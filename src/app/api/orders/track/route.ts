import { NextRequest } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { Order } from "@/models/Order";
import { apiError, apiSuccess, handleApiError } from "@/lib/api-response";

export async function GET(req: NextRequest) {
  try {
    const orderNumber = req.nextUrl.searchParams.get("orderNumber")?.trim();
    const contact = req.nextUrl.searchParams.get("contact")?.trim().toLowerCase();

    if (!orderNumber || !contact) {
      return apiError("Order number and email/phone are required.", 400);
    }

    await connectDB();
    const order = await Order.findOne({ orderNumber }).lean();
    if (!order) {
      return apiError("No order found with that order number.", 404);
    }

    const emailMatches = order.shippingAddress.email.toLowerCase() === contact;
    const phoneMatches = order.shippingAddress.phone.replace(/\s+/g, "") === contact.replace(/\s+/g, "");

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
