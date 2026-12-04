import { NextRequest } from "next/server";
import crypto from "crypto";
import { connectDB } from "@/lib/mongodb";
import { User } from "@/models/User";
import { forgotPasswordSchema } from "@/validations/auth";
import { apiError, apiSuccess, handleApiError } from "@/lib/api-response";
import { checkRateLimit } from "@/lib/rate-limit";

export async function POST(req: NextRequest) {
  try {
    const ip = req.headers.get("x-forwarded-for") || "local";
    const rl = checkRateLimit(`forgot:${ip}`, 5, 60_000);
    if (!rl.allowed) {
      return apiError("Too many requests. Please try again later.", 429);
    }

    const body = await req.json();
    const parsed = forgotPasswordSchema.parse(body);

    await connectDB();
    const user = await User.findOne({ email: parsed.email });

    if (user) {
      const resetToken = crypto.randomBytes(32).toString("hex");
      const hashedToken = crypto
        .createHash("sha256")
        .update(resetToken)
        .digest("hex");

      user.resetPasswordToken = hashedToken;
      user.resetPasswordExpires = new Date(Date.now() + 60 * 60 * 1000); // 1 hour
      await user.save();

      // In production, send resetToken via email provider (Resend/SendGrid/SMTP).
      if (process.env.NODE_ENV !== "production") {
        console.log(
          `[DEV PASSWORD RESET] Email: ${user.email} | Reset URL: ${process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"}/reset-password?token=${resetToken}`
        );
      }
    }

    return apiSuccess({
      message:
        "If an account exists for that email, a password reset link has been generated.",
    });
  } catch (err) {
    return handleApiError(err);
  }
}
