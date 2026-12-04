import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { getStripeClient } from "@/lib/stripe";
import { Order } from "@/models/Order";
import { Payment } from "@/models/Payment";
import { Cart } from "@/models/Cart";

export async function POST(req: NextRequest) {
  const sig = req.headers.get("stripe-signature");
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

  if (!sig || !webhookSecret) {
    return NextResponse.json(
      { error: "Missing Stripe signature or webhook secret." },
      { status: 400 }
    );
  }

  let event;
  try {
    const rawBody = await req.text();
    const stripe = getStripeClient();
    event = stripe.webhooks.constructEvent(rawBody, sig, webhookSecret);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Invalid signature";
    return NextResponse.json({ error: message }, { status: 400 });
  }

  if (event.type === "checkout.session.completed") {
    const session = event.data.object;
    const orderId = session.metadata?.orderId;
    const paymentId = session.metadata?.paymentId;

    if (orderId && paymentId) {
      await connectDB();
      const payment = await Payment.findById(paymentId);

      // Idempotency guard: prevent duplicate payment processing
      if (payment && payment.status !== "PAID") {
        payment.status = "PAID";
        payment.rawResponse = session as unknown as Record<string, unknown>;
        await payment.save();

        const order = await Order.findByIdAndUpdate(
          orderId,
          {
            paymentStatus: "PAID",
            orderStatus: "CONFIRMED",
            $push: {
              timeline: {
                status: "CONFIRMED",
                note: "Payment verified via Stripe webhook.",
                changedAt: new Date(),
              },
            },
          },
          { new: true }
        );

        if (order?.userId) {
          await Cart.findOneAndUpdate(
            { userId: order.userId },
            { $set: { items: [] } }
          );
        }
      }
    }
  }

  return NextResponse.json({ received: true });
}
