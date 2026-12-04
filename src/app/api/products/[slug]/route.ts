import { NextRequest } from "next/server";
import { getProductBySlug } from "@/services/product.service";
import { apiError, apiSuccess, handleApiError } from "@/lib/api-response";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await context.params;
    const data = await getProductBySlug(slug);
    if (!data) {
      return apiError("Product not found.", 404);
    }
    return apiSuccess(data);
  } catch (err) {
    return handleApiError(err);
  }
}
