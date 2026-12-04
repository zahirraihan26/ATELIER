import { NextRequest } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { Order } from "@/models/Order";
import { ProductVariant } from "@/models/ProductVariant";
import { InventoryHistory } from "@/models/InventoryHistory";
import { requireAuth } from "@/lib/auth";
import { apiError, apiSuccess, handleApiError } from "@/lib/api-response";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const session = await requireAuth();
    const { id } = await context.params;
    await connectDB();

    const order = await Order.findById(id).lean();
    if (!order) {
      return apiError("Order not found.", 404);
    }

    if (
      session.role !== "ADMIN" &&
      order.userId?.toString() !== session.userId
    ) {
      return apiError("Forbidden.", 403);
    }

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
    const session = await requireAuth();
    const { id } = await context.params;
    const body = await req.json();

    await connectDB();
    const order = await Order.findById(id);
    if (!order) {
      return apiError("Order not found.", 404);
    }

    if (
      session.role !== "ADMIN" &&
      order.userId?.toString() !== session.userId
    ) {
      return apiError("Forbidden.", 403);
    }

    if (body.action === "cancel") {
      if (!["PENDING", "CONFIRMED"].includes(order.orderStatus)) {
        return apiError(
          "Order cannot be cancelled once it is being processed or shipped.",
          400
        );
      }

      // Restore inventory atomically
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
            changedBy: session.userId,
            note: `Order ${order.orderNumber} cancelled by customer`,
          });
        }
      }

      order.orderStatus = "CANCELLED";
      order.timeline.push({
        status: "CANCELLED",
        note: "Order cancelled by customer.",
        changedAt: new Date(),
      });
      await order.save();
    }

    return apiSuccess({ order });
  } catch (err) {
    return handleApiError(err);
  }
}
