import { connectDB } from "@/lib/mongodb";
import { StoreSettings } from "@/models/StoreSettings";
import { apiSuccess, handleApiError } from "@/lib/api-response";

export async function GET() {
  try {
    await connectDB();
    const existing = await StoreSettings.findOne({ key: "default" }).lean();
    const settings =
      existing ?? (await StoreSettings.create({ key: "default" })).toObject();
    return apiSuccess({ settings });
  } catch (err) {
    return handleApiError(err);
  }
}
