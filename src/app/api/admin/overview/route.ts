import { connectDB } from "@/lib/mongodb";
import { requireAdmin } from "@/lib/auth";
import { Order } from "@/models/Order";
import { Product } from "@/models/Product";
import { ProductVariant } from "@/models/ProductVariant";
import { User } from "@/models/User";
import { StoreSettings } from "@/models/StoreSettings";
import { apiSuccess, handleApiError } from "@/lib/api-response";

export async function GET() {
  try {
    await requireAdmin();
    await connectDB();

    const settings = await StoreSettings.findOne({ key: "default" }).lean();
    const lowStockThreshold = settings?.lowStockThreshold ?? 5;

    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const [
      revenueAgg,
      totalOrders,
      pendingOrders,
      completedOrders,
      totalProducts,
      totalCustomers,
      lowStockVariants,
      recentOrders,
      topProducts,
      dailySales,
    ] = await Promise.all([
      Order.aggregate([
        { $match: { orderStatus: { $ne: "CANCELLED" } } },
        { $group: { _id: null, totalRevenueMinor: { $sum: "$totalMinor" } } },
      ]),
      Order.countDocuments(),
      Order.countDocuments({ orderStatus: "PENDING" }),
      Order.countDocuments({ orderStatus: "DELIVERED" }),
      Product.countDocuments(),
      User.countDocuments({ role: "CUSTOMER" }),
      ProductVariant.find({ stock: { $lte: lowStockThreshold }, isActive: true })
        .populate("productId", "name slug sku")
        .sort({ stock: 1 })
        .limit(10)
        .lean(),
      Order.find().sort({ createdAt: -1 }).limit(8).lean(),
      Product.find({ isActive: true })
        .sort({ soldCount: -1 })
        .limit(5)
        .select("name slug soldCount priceMinor discountPriceMinor images")
        .lean(),
      Order.aggregate([
        {
          $match: {
            createdAt: { $gte: thirtyDaysAgo },
            orderStatus: { $ne: "CANCELLED" },
          },
        },
        {
          $group: {
            _id: {
              $dateToString: { format: "%Y-%m-%d", date: "$createdAt" },
            },
            revenueMinor: { $sum: "$totalMinor" },
            orders: { $sum: 1 },
          },
        },
        { $sort: { _id: 1 } },
      ]),
    ]);

    return apiSuccess({
      stats: {
        totalRevenueMinor: revenueAgg[0]?.totalRevenueMinor ?? 0,
        totalOrders,
        pendingOrders,
        completedOrders,
        totalProducts,
        totalCustomers,
        lowStockCount: lowStockVariants.length,
      },
      lowStockVariants,
      recentOrders,
      topProducts,
      dailySales,
    });
  } catch (err) {
    return handleApiError(err);
  }
}
