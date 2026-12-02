import { NextRequest } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { Address } from "@/models/Address";
import { requireAuth } from "@/lib/auth";
import { addressSchema } from "@/validations/checkout";
import { apiError, apiSuccess, handleApiError } from "@/lib/api-response";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const session = await requireAuth();
    const { id } = await context.params;
    await connectDB();

    const address = await Address.findOne({ _id: id, userId: session.userId }).lean();
    if (!address) {
      return apiError("Address not found.", 404);
    }
    return apiSuccess({ address });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const session = await requireAuth();
    const { id } = await context.params;
    const body = await req.json();
    const parsed = addressSchema.parse(body);

    await connectDB();
    if (parsed.isDefault) {
      await Address.updateMany(
        { userId: session.userId },
        { $set: { isDefault: false } }
      );
    }

    const address = await Address.findOneAndUpdate(
      { _id: id, userId: session.userId },
      parsed,
      { new: true }
    );
    if (!address) {
      return apiError("Address not found.", 404);
    }
    return apiSuccess({ address });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const session = await requireAuth();
    const { id } = await context.params;
    await connectDB();

    const deleted = await Address.findOneAndDelete({
      _id: id,
      userId: session.userId,
    });
    if (!deleted) {
      return apiError("Address not found.", 404);
    }
    return apiSuccess({ deleted: true });
  } catch (err) {
    return handleApiError(err);
  }
}
