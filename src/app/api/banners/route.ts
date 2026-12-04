import { NextRequest } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { Banner } from "@/models/Banner";
import { apiSuccess, handleApiError } from "@/lib/api-response";

export async function GET(req: NextRequest) {
  try {
    await connectDB();
    const placement = req.nextUrl.searchParams.get("placement");
    const now = new Date();

    const filter: Record<string, unknown> = {
      isActive: true,
      $and: [
        { $or: [{ startsAt: null }, { startsAt: { $lte: now } }] },
        { $or: [{ endsAt: null }, { endsAt: { $gte: now } }] },
      ],
    };
    if (placement) filter.placement = placement;

    const banners = await Banner.find(filter)
      .sort({ sortOrder: 1, createdAt: -1 })
      .lean();

    return apiSuccess({ banners });
  } catch (err) {
    return handleApiError(err);
  }
}
