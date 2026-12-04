import { NextRequest } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { Order } from "@/models/Order";
import { apiError, apiSuccess, handleApiError } from "@/lib/api-response";

function normalizePhoneDigits(value: string): string {
  return value.replace(/\D/g, "");
}

export async function GET(req: NextRequest) {
  try {
    const rawOrderNumber = req.nextUrl.searchParams.get("orderNumber")?.trim() || "";
    const orderNumber = rawOrderNumber.replace(/^#/, "").trim();
    const contact = req.nextUrl.searchParams.get("contact")?.trim().toLowerCase() || "";

    if (!orderNumber || !contact) {
      return apiError("Order number and email/phone are required.", 400);
    }

    await connectDB();
    const escapedOrderNum = orderNumber.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const order = await Order.findOne({
      orderNumber: new RegExp(`^${escapedOrderNum}$`, "i"),
    }).lean();

    if (!order) {
      return apiError("No order found with that order number.", 404);
    }

    const orderEmail = order.shippingAddress?.email?.trim().toLowerCase() || "";
    const emailMatches = Boolean(orderEmail) && orderEmail === contact;

    const orderDigits = normalizePhoneDigits(order.shippingAddress?.phone || "");
    const contactDigits = normalizePhoneDigits(contact);
    const phoneMatches =
      Boolean(orderDigits) &&
      Boolean(contactDigits) &&
      (orderDigits === contactDigits ||
        (orderDigits.length >= 10 &&
          contactDigits.length >= 10 &&
          orderDigits.slice(-10) === contactDigits.slice(-10)));

    if (!emailMatches && !phoneMatches) {
      return apiError("Order verification details do not match.", 403);
    }

    return apiSuccess({
      order: {
        orderNumber: order.orderNumber,
        orderStatus: order.orderStatus,
        paymentStatus: order.paymentStatus,
        paymentMethod: order.paymentMethod,
        deliveryMethod: order.deliveryMethod,
        subtotalMinor: order.subtotalMinor,
        discountMinor: order.discountMinor,
        deliveryChargeMinor: order.deliveryChargeMinor,
        totalMinor: order.totalMinor,
        items: order.items,
        timeline: order.timeline,
        createdAt: order.createdAt,
      },
    });
  } catch (err) {
    return handleApiError(err);
  }
}
