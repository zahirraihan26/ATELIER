import { NextRequest } from "next/server";
import { z } from "zod";
import { connectDB } from "@/lib/mongodb";
import { requireAdmin } from "@/lib/auth";
import { Order, OrderStatus, PaymentStatus } from "@/models/Order";
import { ProductVariant } from "@/models/ProductVariant";
import { InventoryHistory } from "@/models/InventoryHistory";
import { apiError, apiSuccess, handleApiError } from "@/lib/api-response";

const updateOrderSchema = z.object({
  orderStatus: z
    .enum([
      "PENDING",
      "CONFIRMED",
      "PROCESSING",
      "SHIPPED",
      "DELIVERED",
      "CANCELLED",
      "RETURN_REQUESTED",
      "RETURNED",
    ])
    .optional(),
  paymentStatus: z
    .enum(["UNPAID", "PENDING", "PAID", "FAILED", "REFUNDED"])
    .optional(),
  note: z.string().trim().max(300).optional(),
});

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdmin();
    const { id } = await context.params;
    await connectDB();

    const order = await Order.findById(id).lean();
    if (!order) return apiError("Order not found.", 404);
    return apiSuccess({ order });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const admin = await requireAdmin();
    const { id } = await context.params;
    const body = await req.json();
    const parsed = updateOrderSchema.parse(body);

    await connectDB();
    const order = await Order.findById(id);
    if (!order) return apiError("Order not found.", 404);

    if (
      parsed.orderStatus &&
      parsed.orderStatus !== order.orderStatus
    ) {
      // Restore stock if transitioning into CANCELLED from a non-cancelled state
      if (
        parsed.orderStatus === "CANCELLED" &&
        order.orderStatus !== "CANCELLED"
      ) {
        for (const item of order.items) {
          const updated = await ProductVariant.findByIdAndUpdate(
            item.variantId,
            { $inc: { stock: item.quantity } },
            { new: true }
          );
          if (updated) {
            await InventoryHistory.create({
              productId: item.productId,
              variantId: item.variantId,
              previousStock: updated.stock - item.quantity,
              newStock: updated.stock,
              changeAmount: item.quantity,
              reason: "ORDER_CANCELLED",
              orderId: order._id,
              changedBy: admin.userId,
              note: `Order ${order.orderNumber} cancelled by admin`,
            });
          }
        }
      }

      order.orderStatus = parsed.orderStatus as OrderStatus;
      order.timeline.push({
        status: parsed.orderStatus as OrderStatus,
        note: parsed.note || `Order status updated to ${parsed.orderStatus}`,
        changedAt: new Date(),
      });
    }

    if (parsed.paymentStatus) {
      // Business rule: COD orders can be marked PAID when collected/delivered
      order.paymentStatus = parsed.paymentStatus as PaymentStatus;
    }

    await order.save();
    return apiSuccess({ order });
  } catch (err) {
    return handleApiError(err);
  }
}
