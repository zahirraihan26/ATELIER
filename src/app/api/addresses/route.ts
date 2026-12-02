import { NextRequest } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { Address } from "@/models/Address";
import { requireAuth } from "@/lib/auth";
import { addressSchema } from "@/validations/checkout";
import { apiSuccess, handleApiError } from "@/lib/api-response";

export async function GET() {
  try {
    const session = await requireAuth();
    await connectDB();
    const addresses = await Address.find({ userId: session.userId })
      .sort({ isDefault: -1, createdAt: -1 })
      .lean();
    return apiSuccess({ addresses });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await requireAuth();
    const body = await req.json();
    const parsed = addressSchema.parse(body);

    await connectDB();
    if (parsed.isDefault) {
      await Address.updateMany(
        { userId: session.userId },
        { $set: { isDefault: false } }
      );
    }

    const address = await Address.create({
      ...parsed,
      userId: session.userId,
    });

    return apiSuccess({ address }, 201);
  } catch (err) {
    return handleApiError(err);
  }
}
