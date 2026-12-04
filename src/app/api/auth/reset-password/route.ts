import { NextRequest } from "next/server";
import bcrypt from "bcryptjs";
import crypto from "crypto";
import { connectDB } from "@/lib/mongodb";
import { User } from "@/models/User";
import { resetPasswordSchema } from "@/validations/auth";
import { apiError, apiSuccess, handleApiError } from "@/lib/api-response";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = resetPasswordSchema.parse(body);

    const hashedToken = crypto
      .createHash("sha256")
      .update(parsed.token)
      .digest("hex");

    await connectDB();

    const user = await User.findOne({
      resetPasswordToken: hashedToken,
      resetPasswordExpires: { $gt: new Date() },
    }).select("+resetPasswordToken +resetPasswordExpires");

    if (!user) {
      return apiError("Reset token is invalid or has expired.", 400);
    }

    user.passwordHash = await bcrypt.hash(parsed.password, 12);
    user.resetPasswordToken = undefined;
    user.resetPasswordExpires = undefined;
    await user.save();

    return apiSuccess({
      message: "Password has been reset successfully. You may now sign in.",
    });
  } catch (err) {
    return handleApiError(err);
  }
}
