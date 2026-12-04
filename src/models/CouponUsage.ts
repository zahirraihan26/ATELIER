import mongoose, { Schema, Document, Model } from "mongoose";

export interface ICouponUsage extends Document {
  _id: mongoose.Types.ObjectId;
  couponId: mongoose.Types.ObjectId;
  userId?: mongoose.Types.ObjectId | null;
  email: string;
  orderId: mongoose.Types.ObjectId;
  discountAppliedMinor: number;
  createdAt: Date;
}

const CouponUsageSchema = new Schema<ICouponUsage>(
  {
    couponId: {
      type: Schema.Types.ObjectId,
      ref: "Coupon",
      required: true,
      index: true,
    },
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      default: null,
      index: true,
    },
    email: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    orderId: {
      type: Schema.Types.ObjectId,
      ref: "Order",
      required: true,
    },
    discountAppliedMinor: {
      type: Number,
      required: true,
      min: 0,
    },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

export const CouponUsage: Model<ICouponUsage> =
  mongoose.models.CouponUsage ||
  mongoose.model<ICouponUsage>("CouponUsage", CouponUsageSchema);
