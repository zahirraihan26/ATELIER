import { connectDB } from "@/lib/mongodb";
import { Category } from "@/models/Category";
import { apiSuccess, handleApiError } from "@/lib/api-response";

export async function GET() {
  try {
    await connectDB();
    const categories = await Category.find({ isActive: true })
      .sort({ sortOrder: 1, name: 1 })
      .lean();

    const parents = categories.filter((c) => !c.parentId);
    const tree = parents.map((p) => ({
      ...p,
      _id: p._id.toString(),
      subcategories: categories
        .filter((c) => c.parentId?.toString() === p._id.toString())
        .map((sub) => ({
          ...sub,
          _id: sub._id.toString(),
          parentId: sub.parentId?.toString() || null,
        })),
    }));

    return apiSuccess({ categories: tree });
  } catch (err) {
    return handleApiError(err);
  }
}
