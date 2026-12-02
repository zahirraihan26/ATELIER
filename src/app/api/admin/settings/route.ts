import { NextRequest } from "next/server";
import { z } from "zod";
import { connectDB } from "@/lib/mongodb";
import { requireAdmin } from "@/lib/auth";
import { StoreSettings } from "@/models/StoreSettings";
import { toMinorUnits } from "@/lib/money";
import { apiSuccess, handleApiError } from "@/lib/api-response";

const updateSettingsSchema = z.object({
  storeName: z.string().trim().min(1),
  announcementText: z.string().trim(),
  announcementActive: z.boolean(),
  insideDhakaChargeMajor: z.coerce.number().min(0),
  outsideDhakaChargeMajor: z.coerce.number().min(0),
  freeShippingThresholdMajor: z.coerce.number().min(0),
  lowStockThreshold: z.coerce.number().int().min(1),
  supportEmail: z.string().email(),
  supportPhone: z.string().trim(),
});

export async function GET() {
  try {
    await requireAdmin();
    await connectDB();
    const existing = await StoreSettings.findOne({ key: "default" }).lean();
    const settings =
      existing ?? (await StoreSettings.create({ key: "default" })).toObject();
    return apiSuccess({ settings });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function PATCH(req: NextRequest) {
  try {
    await requireAdmin();
    const body = await req.json();
    const parsed = updateSettingsSchema.parse(body);

    await connectDB();
    const settings = await StoreSettings.findOneAndUpdate(
      { key: "default" },
      {
        storeName: parsed.storeName,
        announcementText: parsed.announcementText,
        announcementActive: parsed.announcementActive,
        insideDhakaChargeMinor: toMinorUnits(parsed.insideDhakaChargeMajor),
        outsideDhakaChargeMinor: toMinorUnits(parsed.outsideDhakaChargeMajor),
        freeShippingThresholdMinor: toMinorUnits(
          parsed.freeShippingThresholdMajor
        ),
        lowStockThreshold: parsed.lowStockThreshold,
        supportEmail: parsed.supportEmail,
        supportPhone: parsed.supportPhone,
      },
      { upsert: true, new: true }
    );

    return apiSuccess({ settings });
  } catch (err) {
    return handleApiError(err);
  }
}
