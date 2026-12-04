import { NextRequest } from "next/server";
import { getSession } from "@/lib/auth";
import { checkoutSchema } from "@/validations/checkout";
import { createOrderSecurely } from "@/services/order.service";
import { isStripeConfigured, getStripeClient } from "@/lib/stripe";
import {
  isSSLCommerzConfigured,
  initiateSSLCommerzPayment,
} from "@/lib/sslcommerz";
import { Order } from "@/models/Order";
import { Payment } from "@/models/Payment";
import { ProductVariant } from "@/models/ProductVariant";
import { apiError, apiSuccess, handleApiError } from "@/lib/api-response";
import { checkRateLimit } from "@/lib/rate-limit";

async function rollbackUnpaidGatewayOrder(orderId: string) {
  const order = await Order.findById(orderId);
  if (!order) return;
  await Promise.all(
    order.items.map((item) =>
      ProductVariant.findByIdAndUpdate(item.variantId, {
        $inc: { stock: item.quantity },
      })
    )
  );
  await Order.findByIdAndUpdate(orderId, {
    orderStatus: "CANCELLED",
    paymentStatus: "FAILED",
  });
  await Payment.findOneAndUpdate({ orderId }, { status: "FAILED" });
}

export async function POST(req: NextRequest) {
  try {
    const ip = req.headers.get("x-forwarded-for") || "local";
    const rl = checkRateLimit(`checkout:${ip}`, 10, 60_000);
    if (!rl.allowed) {
      return apiError("Too many checkout attempts. Please wait a moment.", 429);
    }

    const session = await getSession();
    const body = await req.json();
    const parsed = checkoutSchema.parse(body);

    const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

    if (parsed.paymentMethod === "STRIPE" && !isStripeConfigured()) {
      return apiError(
        "Stripe payment gateway is not configured in environment variables. Please choose Cash on Delivery or configure STRIPE_SECRET_KEY.",
        503
      );
    }

    if (parsed.paymentMethod === "SSLCOMMERZ" && !isSSLCommerzConfigured()) {
      return apiError(
        "SSLCOMMERZ credentials are not configured. Please set SSLCOMMERZ_STORE_ID and SSLCOMMERZ_STORE_PASSWORD or choose Cash on Delivery.",
        503
      );
    }

    const { order, payment } = await createOrderSecurely({
      userId: session?.userId ?? null,
      ...parsed,
    });

    if (parsed.paymentMethod === "COD") {
      return apiSuccess(
        {
          orderId: order._id.toString(),
          orderNumber: order.orderNumber,
          paymentMethod: "COD",
          totalMinor: order.totalMinor,
        },
        201
      );
    }

    if (parsed.paymentMethod === "STRIPE") {
      try {
        const stripe = getStripeClient();
        const checkoutSession = await stripe.checkout.sessions.create({
          mode: "payment",
          customer_email: parsed.email,
          line_items: [
            {
              price_data: {
                currency: "bdt",
                product_data: {
                  name: `ATELIER Order ${order.orderNumber}`,
                  description: `${order.items.length} item(s)`,
                },
                unit_amount: order.totalMinor,
              },
              quantity: 1,
            },
          ],
          metadata: {
            orderId: order._id.toString(),
            orderNumber: order.orderNumber,
            paymentId: payment._id.toString(),
          },
          success_url: `${appUrl}/checkout/success?order=${order.orderNumber}&provider=stripe`,
          cancel_url: `${appUrl}/checkout?cancelled=true&order=${order.orderNumber}`,
        });

        await Payment.findByIdAndUpdate(payment._id, {
          providerSessionId: checkoutSession.id,
        });

        return apiSuccess(
          {
            orderId: order._id.toString(),
            orderNumber: order.orderNumber,
            paymentMethod: "STRIPE",
            redirectUrl: checkoutSession.url,
          },
          201
        );
      } catch (err) {
        await rollbackUnpaidGatewayOrder(order._id.toString());
        throw err;
      }
    }

    // SSLCOMMERZ
    try {
      const sslRes = await initiateSSLCommerzPayment({
        tranId: payment.transactionId,
        totalAmountMajor: order.totalMinor / 100,
        currency: "BDT",
        customerName: parsed.fullName,
        customerEmail: parsed.email,
        customerPhone: parsed.phone,
        customerAddress: `${parsed.detailedAddress}, ${parsed.area}`,
        customerCity: parsed.city,
        productName: `ATELIER Order ${order.orderNumber}`,
        successUrl: `${appUrl}/api/payments/sslcommerz/callback?type=success`,
        failUrl: `${appUrl}/api/payments/sslcommerz/callback?type=fail`,
        cancelUrl: `${appUrl}/api/payments/sslcommerz/callback?type=cancel`,
        ipnUrl: `${appUrl}/api/payments/sslcommerz/callback?type=ipn`,
      });

      if (sslRes.status !== "SUCCESS" || !sslRes.GatewayPageURL) {
        throw new Error(
          sslRes.failedreason || "Failed to initialize SSLCOMMERZ session."
        );
      }

      await Payment.findByIdAndUpdate(payment._id, {
        providerSessionId: sslRes.sessionkey,
        rawResponse: sslRes as unknown as Record<string, unknown>,
      });

      return apiSuccess(
        {
          orderId: order._id.toString(),
          orderNumber: order.orderNumber,
          paymentMethod: "SSLCOMMERZ",
          redirectUrl: sslRes.GatewayPageURL,
        },
        201
      );
    } catch (err) {
      await rollbackUnpaidGatewayOrder(order._id.toString());
      throw err;
    }
  } catch (err) {
    return handleApiError(err);
  }
}
