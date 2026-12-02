import { NextRequest } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { requireAdmin } from "@/lib/auth";
import { User } from "@/models/User";
import { Order } from "@/models/Order";
import { apiError, apiSuccess, handleApiError } from "@/lib/api-response";

export async function GET(req: NextRequest) {
  try {
    await requireAdmin();
    await connectDB();

    const q = req.nextUrl.searchParams.get("q")?.trim();
    const filter: Record<string, unknown> = { role: "CUSTOMER" };
    if (q) {
      const regex = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
      filter.$or = [{ name: regex }, { email: regex }, { phone: regex }];
    }

    const customers = await User.find(filter)
      .select("name email phone isActive emailVerified createdAt")
      .sort({ createdAt: -1 })
      .limit(100)
      .lean();

    const userIds = customers.map((c) => c._id);
    const orderStats = await Order.aggregate([
      { $match: { userId: { $in: userIds }, orderStatus: { $ne: "CANCELLED" } } },
      {
        $group: {
          _id: "$userId",
          orderCount: { $sum: 1 },
          totalSpentMinor: { $sum: "$totalMinor" },
        },
      },
    ]);

    const statsMap = new Map(
      orderStats.map((s) => [s._id.toString(), s])
    );

    const enriched = customers.map((c) => {
      const st = statsMap.get(c._id.toString());
      return {
        ...c,
        _id: c._id.toString(),
        orderCount: st?.orderCount ?? 0,
        totalSpentMinor: st?.totalSpentMinor ?? 0,
      };
    });

    return apiSuccess({ customers: enriched });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function PATCH(req: NextRequest) {
  try {
    await requireAdmin();
    const body = await req.json();
    const { userId, isActive } = body as { userId: string; isActive: boolean };
    if (!userId || typeof isActive !== "boolean") {
      return apiError("userId and isActive are required.", 400);
    }

    await connectDB();
    const updated = await User.findByIdAndUpdate(
      userId,
      { isActive },
      { new: true }
    ).select("name email phone isActive");

    return apiSuccess({ customer: updated });
  } catch (err) {
    return handleApiError(err);
  }
}
