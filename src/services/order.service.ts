import mongoose from "mongoose";
import { connectDB } from "@/lib/mongodb";
import { getEffectivePriceMinor } from "@/lib/money";
import { generateOrderNumber } from "@/lib/utils";
import { Product } from "@/models/Product";
import { ProductVariant } from "@/models/ProductVariant";
import { Order, DeliveryMethod, PaymentMethod, IOrderItem } from "@/models/Order";
import { Payment } from "@/models/Payment";
import { Cart } from "@/models/Cart";
import { Coupon } from "@/models/Coupon";
import { CouponUsage } from "@/models/CouponUsage";
import { InventoryHistory } from "@/models/InventoryHistory";
import { StoreSettings } from "@/models/StoreSettings";
import { validateCouponForOrder } from "./coupon.service";

export interface CheckoutInput {
  userId?: string | null;
  fullName: string;
  phone: string;
  email: string;
  district: string;
  city: string;
  area: string;
  detailedAddress: string;
  postalCode?: string;
  deliveryInstructions?: string;
  deliveryMethod: DeliveryMethod;
  paymentMethod: PaymentMethod;
  couponCode?: string;
  items: { productId: string; variantId: string; quantity: number }[];
}

export async function createOrderSecurely(input: CheckoutInput) {
  await connectDB();

  const settings = await StoreSettings.findOne({ key: "default" }).lean();
  const insideDhakaMinor = settings?.insideDhakaChargeMinor ?? 7000;
  const outsideDhakaMinor = settings?.outsideDhakaChargeMinor ?? 13000;
  const freeThresholdMinor = settings?.freeShippingThresholdMinor ?? 350000;

  // 1. Validate products, variants, and recalculate prices on the server
  const orderItems: IOrderItem[] = [];
  let subtotalMinor = 0;

  const decrementedVariants: {
    variantId: mongoose.Types.ObjectId;
    productId: mongoose.Types.ObjectId;
    qty: number;
    previousStock: number;
    newStock: number;
  }[] = [];

  try {
    for (const item of input.items) {
      const product = await Product.findOne({
        _id: item.productId,
        isActive: true,
      }).lean();

      if (!product) {
        throw new Error("One or more products in your cart are unavailable.");
      }

      // Atomic stock decrement to prevent overselling
      const updatedVariant = await ProductVariant.findOneAndUpdate(
        {
          _id: item.variantId,
          productId: product._id,
          isActive: true,
          stock: { $gte: item.quantity },
        },
        { $inc: { stock: -item.quantity } },
        { new: true }
      );

      if (!updatedVariant) {
        throw new Error(
          `Insufficient stock for ${product.name}. Please update your cart.`
        );
      }

      decrementedVariants.push({
        variantId: updatedVariant._id,
        productId: product._id,
        qty: item.quantity,
        previousStock: updatedVariant.stock + item.quantity,
        newStock: updatedVariant.stock,
      });

      const basePriceMinor =
        updatedVariant.priceMinor && updatedVariant.priceMinor > 0
          ? updatedVariant.priceMinor
          : getEffectivePriceMinor(
              product.priceMinor,
              product.discountPriceMinor
            );

      const lineTotalMinor = basePriceMinor * item.quantity;
      subtotalMinor += lineTotalMinor;

      orderItems.push({
        productId: product._id,
        variantId: updatedVariant._id,
        productName: product.name,
        productSlug: product.slug,
        productImage: updatedVariant.image || product.images[0]?.url,
        variantSku: updatedVariant.variantSku,
        size: updatedVariant.size,
        color: updatedVariant.color,
        unitPriceMinor: basePriceMinor,
        quantity: item.quantity,
        totalPriceMinor: lineTotalMinor,
      });
    }

    // 2. Validate coupon if provided
    let discountMinor = 0;
    let couponId: mongoose.Types.ObjectId | null = null;
    let appliedCouponCode: string | null = null;

    if (input.couponCode && input.couponCode.trim()) {
      const couponRes = await validateCouponForOrder({
        code: input.couponCode,
        subtotalMinor,
        userId: input.userId,
        email: input.email,
      });

      if (!couponRes.valid) {
        throw new Error(couponRes.message);
      }

      discountMinor = couponRes.discountMinor;
      couponId = new mongoose.Types.ObjectId(couponRes.couponId);
      appliedCouponCode = couponRes.code ?? null;
    }

    // 3. Calculate delivery charge
    const afterDiscount = Math.max(0, subtotalMinor - discountMinor);
    let deliveryChargeMinor =
      input.deliveryMethod === "INSIDE_DHAKA"
        ? insideDhakaMinor
        : outsideDhakaMinor;

    if (freeThresholdMinor > 0 && afterDiscount >= freeThresholdMinor) {
      deliveryChargeMinor = 0;
    }

    const totalMinor = afterDiscount + deliveryChargeMinor;
    const orderNumber = generateOrderNumber();

    // 4. Create Order
    const order = await Order.create({
      orderNumber,
      userId: input.userId ? new mongoose.Types.ObjectId(input.userId) : null,
      guestEmail: !input.userId ? input.email.toLowerCase() : undefined,
      items: orderItems,
      shippingAddress: {
        fullName: input.fullName,
        phone: input.phone,
        email: input.email.toLowerCase(),
        district: input.district,
        city: input.city,
        area: input.area,
        detailedAddress: input.detailedAddress,
        postalCode: input.postalCode || undefined,
        deliveryInstructions: input.deliveryInstructions || undefined,
      },
      deliveryMethod: input.deliveryMethod,
      subtotalMinor,
      discountMinor,
      deliveryChargeMinor,
      totalMinor,
      couponCode: appliedCouponCode,
      couponId,
      paymentMethod: input.paymentMethod,
      paymentStatus: input.paymentMethod === "COD" ? "UNPAID" : "PENDING",
      orderStatus: "PENDING",
      timeline: [
        {
          status: "PENDING",
          note:
            input.paymentMethod === "COD"
              ? "Order placed with Cash on Delivery."
              : `Order initialized via ${input.paymentMethod}. Awaiting payment verification.`,
          changedAt: new Date(),
        },
      ],
    });

    // 5. Create Payment record
    const transactionId = `TXN-${orderNumber}-${Date.now()}`;
    const payment = await Payment.create({
      orderId: order._id,
      userId: input.userId ? new mongoose.Types.ObjectId(input.userId) : null,
      provider: input.paymentMethod,
      transactionId,
      amountMinor: totalMinor,
      currency: "BDT",
      status: input.paymentMethod === "COD" ? "UNPAID" : "PENDING",
    });

    // 6. Record InventoryHistory & increment soldCount
    await Promise.all([
      InventoryHistory.insertMany(
        decrementedVariants.map((dv) => ({
          productId: dv.productId,
          variantId: dv.variantId,
          previousStock: dv.previousStock,
          newStock: dv.newStock,
          changeAmount: -dv.qty,
          reason: "ORDER_PLACED",
          orderId: order._id,
          changedBy: input.userId
            ? new mongoose.Types.ObjectId(input.userId)
            : null,
          note: `Order ${orderNumber}`,
        }))
      ),
      ...decrementedVariants.map((dv) =>
        Product.findByIdAndUpdate(dv.productId, {
          $inc: { soldCount: dv.qty },
        })
      ),
    ]);

    // 7. Record Coupon usage if applied
    if (couponId) {
      await Promise.all([
        Coupon.findByIdAndUpdate(couponId, { $inc: { usedCount: 1 } }),
        CouponUsage.create({
          couponId,
          userId: input.userId
            ? new mongoose.Types.ObjectId(input.userId)
            : null,
          email: input.email.toLowerCase(),
          orderId: order._id,
          discountAppliedMinor: discountMinor,
        }),
      ]);
    }

    // 8. Clear authenticated user's cart
    if (input.userId && input.paymentMethod === "COD") {
      await Cart.findOneAndUpdate(
        { userId: input.userId },
        { $set: { items: [] } }
      );
    }

    return { order, payment };
  } catch (err) {
    // Rollback any decremented stock if order creation failed mid-loop
    if (decrementedVariants.length > 0) {
      await Promise.all(
        decrementedVariants.map((dv) =>
          ProductVariant.findByIdAndUpdate(dv.variantId, {
            $inc: { stock: dv.qty },
          })
        )
      );
    }
    throw err;
  }
}
