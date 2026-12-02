import { NextRequest } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { requireAdmin } from "@/lib/auth";
import { Category } from "@/models/Category";
import { categoryInputSchema } from "@/validations/product";
import { slugify } from "@/lib/utils";
import { apiSuccess, handleApiError } from "@/lib/api-response";

export async function GET() {
  try {
    await requireAdmin();
    await connectDB();
    const categories = await Category.find()
      .populate("parentId", "name slug")
      .sort({ sortOrder: 1, name: 1 })
      .lean();
    return apiSuccess({ categories });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(req: NextRequest) {
  try {
    await requireAdmin();
    const body = await req.json();
    const parsed = categoryInputSchema.parse(body);

    await connectDB();
    const category = await Category.create({
      name: parsed.name,
      slug: parsed.slug ? slugify(parsed.slug) : slugify(parsed.name),
      description: parsed.description,
      image: parsed.image,
      parentId: parsed.parentId || null,
      isActive: parsed.isActive,
      sortOrder: parsed.sortOrder,
    });

    return apiSuccess({ category }, 201);
  } catch (err) {
    return handleApiError(err);
  }
}
