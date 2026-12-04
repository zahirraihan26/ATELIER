import { NextRequest } from "next/server";
import { z } from "zod";
import { connectDB } from "@/lib/mongodb";
import { NewsletterSubscriber } from "@/models/NewsletterSubscriber";
import { apiSuccess, handleApiError } from "@/lib/api-response";

const newsletterSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address").toLowerCase(),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { email } = newsletterSchema.parse(body);

    await connectDB();
    await NewsletterSubscriber.findOneAndUpdate(
      { email },
      { email, isSubscribed: true },
      { upsert: true, new: true }
    );

    return apiSuccess({
      message: "Thank you for subscribing to ATELIER updates.",
    });
  } catch (err) {
    return handleApiError(err);
  }
}
