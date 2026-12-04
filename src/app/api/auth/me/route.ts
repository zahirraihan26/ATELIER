import { NextRequest } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { User } from "@/models/User";
import { getSession, requireAuth, signSessionToken, setAuthCookie } from "@/lib/auth";
import { updateProfileSchema } from "@/validations/auth";
import { apiSuccess, handleApiError } from "@/lib/api-response";

export async function GET() {
  try {
    const session = await getSession();
    if (!session) {
      return apiSuccess({ user: null });
    }

    await connectDB();
    const user = await User.findById(session.userId).lean();
    if (!user || !user.isActive) {
      return apiSuccess({ user: null });
    }

    return apiSuccess({
      user: {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        phone: user.phone ?? "",
        role: user.role,
        emailVerified: user.emailVerified,
        createdAt: user.createdAt,
      },
    });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const session = await requireAuth();
    const body = await req.json();
    const parsed = updateProfileSchema.parse(body);

    await connectDB();
    const user = await User.findByIdAndUpdate(
      session.userId,
      {
        name: parsed.name,
        phone: parsed.phone || undefined,
      },
      { new: true }
    );

    if (!user) {
      return apiSuccess({ user: null });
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
        phone: user.phone ?? "",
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
