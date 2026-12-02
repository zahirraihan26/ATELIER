import { NextRequest } from "next/server";
import { z } from "zod";
import { connectDB } from "@/lib/mongodb";
import { requireAdmin } from "@/lib/auth";
import { Banner } from "@/models/Banner";
import { apiSuccess, handleApiError } from "@/lib/api-response";

const bannerSchema = z.object({
  title: z.string().trim().min(2),
  subtitle: z.string().trim().optional(),
  image: z.string().url("Valid image URL is required"),
  ctaText: z.string().trim().optional(),
  ctaUrl: z.string().trim().optional(),
  placement: z.enum(["HERO", "PROMO", "COLLECTION"]).default("HERO"),
  isActive: z.boolean().default(true),
  sortOrder: z.coerce.number().int().default(0),
});

export async function GET() {
  try {
    await requireAdmin();
    await connectDB();
    const banners = await Banner.find().sort({ placement: 1, sortOrder: 1 }).lean();
    return apiSuccess({ banners });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(req: NextRequest) {
  try {
    await requireAdmin();
    const body = await req.json();
    const parsed = bannerSchema.parse(body);

    await connectDB();
    const banner = await Banner.create(parsed);
    return apiSuccess({ banner }, 201);
  } catch (err) {
    return handleApiError(err);
  }
}
