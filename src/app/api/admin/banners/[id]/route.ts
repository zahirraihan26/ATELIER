import { NextRequest } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { requireAdmin } from "@/lib/auth";
import { Banner } from "@/models/Banner";
import { apiError, apiSuccess, handleApiError } from "@/lib/api-response";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdmin();
    const { id } = await context.params;
    const body = await req.json();

    await connectDB();
    const banner = await Banner.findByIdAndUpdate(id, body, { new: true });
    if (!banner) return apiError("Banner not found.", 404);
    return apiSuccess({ banner });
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

    const deleted = await Banner.findByIdAndDelete(id);
    if (!deleted) return apiError("Banner not found.", 404);
    return apiSuccess({ deleted: true });
  } catch (err) {
    return handleApiError(err);
  }
}
