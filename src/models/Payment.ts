import mongoose, { Schema, Document, Model } from "mongoose";
import { PaymentMethod, PaymentStatus } from "./Order";

export interface IPayment extends Document {
  _id: mongoose.Types.ObjectId;
  orderId: mongoose.Types.ObjectId;
  userId?: mongoose.Types.ObjectId | null;
  provider: PaymentMethod;
  transactionId: string;
  providerSessionId?: string;
  valId?: string;
  amountMinor: number;
  currency: string;
  status: PaymentStatus;
  rawResponse?: Record<string, unknown>;
  createdAt: Date;
  updatedAt: Date;
}

const PaymentSchema = new Schema<IPayment>(
  {
    orderId: {
      type: Schema.Types.ObjectId,
      ref: "Order",
      required: true,
      index: true,
    },
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    provider: {
      type: String,
      enum: ["COD", "STRIPE", "SSLCOMMERZ"],
      required: true,
    },
    transactionId: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    providerSessionId: {
      type: String,
      index: true,
    },
    valId: {
      type: String,
    },
    amountMinor: {
      type: Number,
      required: true,
      min: 0,
    },
    currency: {
      type: String,
      default: "BDT",
    },
    status: {
      type: String,
      enum: ["UNPAID", "PENDING", "PAID", "FAILED", "REFUNDED"],
      default: "PENDING",
      index: true,
    },
    rawResponse: {
      type: Schema.Types.Mixed,
    },
  },
  { timestamps: true }
);

export const Payment: Model<IPayment> =
  mongoose.models.Payment || mongoose.model<IPayment>("Payment", PaymentSchema);
