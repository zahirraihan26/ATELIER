import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { requireAdmin } from "@/lib/auth";
import { Order } from "@/models/Order";
import { Product } from "@/models/Product";
import { ProductVariant } from "@/models/ProductVariant";
import { User } from "@/models/User";
import { apiSuccess, handleApiError } from "@/lib/api-response";

export async function GET(req: NextRequest) {
  try {
    await requireAdmin();
    await connectDB();

    const from = req.nextUrl.searchParams.get("from");
    const to = req.nextUrl.searchParams.get("to");
    const format = req.nextUrl.searchParams.get("format");

    const dateFilter: Record<string, Date> = {};
    if (from) dateFilter.$gte = new Date(from);
    if (to) {
      const end = new Date(to);
      end.setHours(23, 59, 59, 999);
      dateFilter.$lte = end;
    }

    const orderMatch: Record<string, unknown> = {};
    if (Object.keys(dateFilter).length > 0) {
      orderMatch.createdAt = dateFilter;
    }

    const [orders, topProducts, lowStock, customerCount] = await Promise.all([
      Order.find(orderMatch).sort({ createdAt: -1 }).lean(),
      Product.find().sort({ soldCount: -1 }).limit(10).lean(),
      ProductVariant.find({ stock: { $lte: 5 } })
        .populate("productId", "name sku")
        .lean(),
      User.countDocuments({ role: "CUSTOMER" }),
    ]);

    const nonCancelled = orders.filter((o) => o.orderStatus !== "CANCELLED");
    const totalRevenueMinor = nonCancelled.reduce(
      (sum, o) => sum + o.totalMinor,
      0
    );

    if (format === "csv") {
      const headers = [
        "OrderNumber",
        "Date",
        "Customer",
        "Email",
        "Phone",
        "OrderStatus",
        "PaymentMethod",
        "PaymentStatus",
        "SubtotalBDT",
        "DiscountBDT",
        "DeliveryBDT",
        "TotalBDT",
      ];
      const rows = orders.map((o) => [
        o.orderNumber,
        new Date(o.createdAt).toISOString(),
        `"${o.shippingAddress.fullName.replace(/"/g, '""')}"`,
        o.shippingAddress.email,
        o.shippingAddress.phone,
        o.orderStatus,
        o.paymentMethod,
        o.paymentStatus,
        (o.subtotalMinor / 100).toFixed(2),
        (o.discountMinor / 100).toFixed(2),
        (o.deliveryChargeMinor / 100).toFixed(2),
        (o.totalMinor / 100).toFixed(2),
      ]);

      const csv = [headers.join(","), ...rows.map((r) => r.join(","))].join(
        "\n"
      );

      return new NextResponse(csv, {
        status: 200,
        headers: {
          "Content-Type": "text/csv; charset=utf-8",
          "Content-Disposition": `attachment; filename="atelier-orders-report.csv"`,
        },
      });
    }

    return apiSuccess({
      summary: {
        totalOrders: orders.length,
        completedOrActiveOrders: nonCancelled.length,
        totalRevenueMinor,
        customerCount,
        lowStockCount: lowStock.length,
      },
      topProducts,
      lowStock,
      orders: orders.slice(0, 50),
    });
  } catch (err) {
    return handleApiError(err);
  }
}
