import { NextRequest } from "next/server";
import bcrypt from "bcryptjs";
import { connectDB } from "@/lib/mongodb";
import { User } from "@/models/User";
import { loginSchema } from "@/validations/auth";
import { signSessionToken, setAuthCookie } from "@/lib/auth";
import { apiError, apiSuccess, handleApiError } from "@/lib/api-response";
import { checkRateLimit } from "@/lib/rate-limit";

export async function POST(req: NextRequest) {
  try {
    const ip = req.headers.get("x-forwarded-for") || "local";
    const rl = checkRateLimit(`login:${ip}`, 20, 60_000);
    if (!rl.allowed) {
      return apiError("Too many login attempts. Please wait a minute.", 429);
    }

    const body = await req.json();
    const parsed = loginSchema.parse(body);

    await connectDB();

    const user = await User.findOne({ email: parsed.email }).select(
      "+passwordHash"
    );

    if (!user) {
      return apiError("Invalid email or password.", 401);
    }

    if (!user.isActive) {
      return apiError("Your account has been suspended. Contact support.", 403);
    }

    const isValid = await bcrypt.compare(parsed.password, user.passwordHash);
    if (!isValid) {
      return apiError("Invalid email or password.", 401);
    }

    const token = await signSessionToken({
      userId: user._id.toString(),
      email: user.email,
      name: user.name,
      role: user.role,
    });

    const response = apiSuccess({
      user: {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
        emailVerified: user.emailVerified,
      },
    });

    setAuthCookie(response, token);
    return response;
  } catch (err) {
    return handleApiError(err);
  }
}
