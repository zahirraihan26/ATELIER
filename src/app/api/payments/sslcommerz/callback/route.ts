import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { validateSSLCommerzPayment } from "@/lib/sslcommerz";
import { Order } from "@/models/Order";
import { Payment } from "@/models/Payment";
import { Cart } from "@/models/Cart";
import { ProductVariant } from "@/models/ProductVariant";

export async function POST(req: NextRequest) {
  const type = req.nextUrl.searchParams.get("type") || "success";
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

  const formData = await req.formData();
  const tranId = String(formData.get("tran_id") || "");
  const valId = String(formData.get("val_id") || "");

  await connectDB();
  const payment = await Payment.findOne({ transactionId: tranId });
  if (!payment) {
    return NextResponse.redirect(`${appUrl}/checkout?error=payment_not_found`);
  }

  const order = await Order.findById(payment.orderId);
  if (!order) {
    return NextResponse.redirect(`${appUrl}/checkout?error=order_not_found`);
  }

  if (type === "fail" || type === "cancel") {
    if (payment.status !== "PAID") {
      payment.status = "FAILED";
      await payment.save();

      if (order.orderStatus !== "CANCELLED") {
        await Promise.all(
          order.items.map((item) =>
            ProductVariant.findByIdAndUpdate(item.variantId, {
              $inc: { stock: item.quantity },
            })
          )
        );
        order.paymentStatus = "FAILED";
        order.orderStatus = "CANCELLED";
        order.timeline.push({
          status: "CANCELLED",
          note: `SSLCOMMERZ payment ${type}.`,
          changedAt: new Date(),
        });
        await order.save();
      }
    }

    return NextResponse.redirect(
      `${appUrl}/checkout?cancelled=true&order=${order.orderNumber}`
    );
  }

  // Success or IPN: MUST validate with SSLCOMMERZ server-to-server
  if (payment.status === "PAID") {
    // Already processed safely
    if (type === "ipn") {
      return NextResponse.json({ status: "already_processed" });
    }
    return NextResponse.redirect(
      `${appUrl}/checkout/success?order=${order.orderNumber}&provider=sslcommerz`
    );
  }

  if (!valId) {
    return NextResponse.redirect(`${appUrl}/checkout?error=missing_val_id`);
  }

  const validation = await validateSSLCommerzPayment(valId);
  const validatedAmountMinor = Math.round(Number(validation.amount) * 100);

  if (
    (validation.status === "VALID" || validation.status === "VALIDATED") &&
    validatedAmountMinor === payment.amountMinor
  ) {
    payment.status = "PAID";
    payment.valId = valId;
    payment.rawResponse = validation as unknown as Record<string, unknown>;
    await payment.save();

    order.paymentStatus = "PAID";
    order.orderStatus = "CONFIRMED";
    order.timeline.push({
      status: "CONFIRMED",
      note: "Payment verified via SSLCOMMERZ validation API.",
      changedAt: new Date(),
    });
    await order.save();

    if (order.userId) {
      await Cart.findOneAndUpdate(
        { userId: order.userId },
        { $set: { items: [] } }
      );
    }

    if (type === "ipn") {
      return NextResponse.json({ status: "validated" });
    }
    return NextResponse.redirect(
      `${appUrl}/checkout/success?order=${order.orderNumber}&provider=sslcommerz`
    );
  }

  return NextResponse.redirect(`${appUrl}/checkout?error=validation_failed`);
}
