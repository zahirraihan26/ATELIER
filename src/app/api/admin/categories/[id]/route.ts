import { NextRequest } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { requireAdmin } from "@/lib/auth";
import { Category } from "@/models/Category";
import { Product } from "@/models/Product";
import { categoryInputSchema } from "@/validations/product";
import { slugify } from "@/lib/utils";
import { apiError, apiSuccess, handleApiError } from "@/lib/api-response";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdmin();
    const { id } = await context.params;
    const body = await req.json();
    const parsed = categoryInputSchema.parse(body);

    await connectDB();
    const category = await Category.findByIdAndUpdate(
      id,
      {
        name: parsed.name,
        slug: parsed.slug ? slugify(parsed.slug) : slugify(parsed.name),
        description: parsed.description,
        image: parsed.image,
        parentId: parsed.parentId || null,
        isActive: parsed.isActive,
        sortOrder: parsed.sortOrder,
      },
      { new: true }
    );

    if (!category) return apiError("Category not found.", 404);
    return apiSuccess({ category });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdmin();
    const { id } = await context.params;
    await connectDB();

    const [productCount, childCount] = await Promise.all([
      Product.countDocuments({
        $or: [{ categoryId: id }, { subcategoryId: id }],
      }),
      Category.countDocuments({ parentId: id }),
    ]);

    if (productCount > 0) {
      return apiError(
        `Cannot delete category: ${productCount} product(s) are still assigned to it. Reassign products first.`,
        400
      );
    }

    if (childCount > 0) {
      return apiError(
        `Cannot delete category: it has ${childCount} subcategory(ies). Delete subcategories first.`,
        400
      );
    }

    const deleted = await Category.findByIdAndDelete(id);
    if (!deleted) return apiError("Category not found.", 404);

    return apiSuccess({ deleted: true });
  } catch (err) {
    return handleApiError(err);
  }
}
