import mongoose, { Schema, Document, Model } from "mongoose";

export interface IStoreSettings extends Document {
  _id: mongoose.Types.ObjectId;
  key: string;
  storeName: string;
  announcementText: string;
  announcementActive: boolean;
  insideDhakaChargeMinor: number;
  outsideDhakaChargeMinor: number;
  freeShippingThresholdMinor: number;
  lowStockThreshold: number;
  supportEmail: string;
  supportPhone: string;
  updatedAt: Date;
}

const StoreSettingsSchema = new Schema<IStoreSettings>(
  {
    key: {
      type: String,
      default: "default",
      unique: true,
    },
    storeName: {
      type: String,
      default: "ATELIER",
    },
    announcementText: {
      type: String,
      default: "Complimentary delivery on orders over ৳3,500 · New Season Collection Out Now",
    },
    announcementActive: {
      type: Boolean,
      default: true,
    },
    insideDhakaChargeMinor: {
      type: Number,
      default: 7000, // 70 BDT
      min: 0,
    },
    outsideDhakaChargeMinor: {
      type: Number,
      default: 13000, // 130 BDT
      min: 0,
    },
    freeShippingThresholdMinor: {
      type: Number,
      default: 350000, // 3,500 BDT
      min: 0,
    },
    lowStockThreshold: {
      type: Number,
      default: 5,
      min: 1,
    },
    supportEmail: {
      type: String,
      default: "support@atelier-store.com",
    },
    supportPhone: {
      type: String,
      default: "+880 1700-000000",
    },
  },
  { timestamps: true }
);

export const StoreSettings: Model<IStoreSettings> =
  mongoose.models.StoreSettings ||
  mongoose.model<IStoreSettings>("StoreSettings", StoreSettingsSchema);
