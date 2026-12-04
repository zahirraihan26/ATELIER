import { NextRequest } from "next/server";
import bcrypt from "bcryptjs";
import { connectDB } from "@/lib/mongodb";
import { User } from "@/models/User";
import { requireAuth } from "@/lib/auth";
import { changePasswordSchema } from "@/validations/auth";
import { apiError, apiSuccess, handleApiError } from "@/lib/api-response";

export async function POST(req: NextRequest) {
  try {
    const session = await requireAuth();
    const body = await req.json();
    const parsed = changePasswordSchema.parse(body);

    await connectDB();
    const user = await User.findById(session.userId).select("+passwordHash");
    if (!user) {
      return apiError("User not found.", 404);
    }

    const matches = await bcrypt.compare(
      parsed.currentPassword,
      user.passwordHash
    );
    if (!matches) {
      return apiError("Current password is incorrect.", 400);
    }

    user.passwordHash = await bcrypt.hash(parsed.newPassword, 12);
    await user.save();

    return apiSuccess({ message: "Password updated successfully." });
  } catch (err) {
    return handleApiError(err);
  }
}
