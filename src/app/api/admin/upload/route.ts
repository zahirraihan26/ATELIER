import { NextRequest } from "next/server";
import { requireAdmin } from "@/lib/auth";
import {
  isCloudinaryConfigured,
  uploadImageToCloudinary,
} from "@/lib/cloudinary";
import { apiError, apiSuccess, handleApiError } from "@/lib/api-response";

const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5MB
const ALLOWED_MIME_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
]);

export async function POST(req: NextRequest) {
  try {
    await requireAdmin();

    if (!isCloudinaryConfigured()) {
      return apiError(
        "Cloudinary is not configured. You can paste an image URL directly or configure CLOUDINARY_* env vars.",
        503
      );
    }

    const formData = await req.formData();
    const file = formData.get("file");

    if (!file || !(file instanceof File)) {
      return apiError("Image file is required.", 400);
    }

    if (!ALLOWED_MIME_TYPES.has(file.type)) {
      return apiError(
        "Invalid file type. Only JPEG, PNG, WEBP, and AVIF are allowed.",
        400
      );
    }

    if (file.size > MAX_FILE_SIZE_BYTES) {
      return apiError("File size exceeds 5MB limit.", 400);
    }

    const arrayBuffer = await file.arrayBuffer();
    const base64 = Buffer.from(arrayBuffer).toString("base64");
    const dataUri = `data:${file.type};base64,${base64}`;

    const uploaded = await uploadImageToCloudinary(dataUri);
    return apiSuccess(uploaded, 201);
  } catch (err) {
    return handleApiError(err);
  }
}
