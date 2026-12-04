import mongoose, { Schema, Document, Model } from "mongoose";

export interface IInventoryHistory extends Document {
  _id: mongoose.Types.ObjectId;
  productId: mongoose.Types.ObjectId;
  variantId: mongoose.Types.ObjectId;
  previousStock: number;
  newStock: number;
  changeAmount: number;
  reason: "ORDER_PLACED" | "ORDER_CANCELLED" | "MANUAL_ADJUSTMENT" | "RESTOCK";
  orderId?: mongoose.Types.ObjectId | null;
  changedBy?: mongoose.Types.ObjectId | null;
  note?: string;
  createdAt: Date;
}

const InventoryHistorySchema = new Schema<IInventoryHistory>(
  {
    productId: {
      type: Schema.Types.ObjectId,
      ref: "Product",
      required: true,
      index: true,
    },
    variantId: {
      type: Schema.Types.ObjectId,
      ref: "ProductVariant",
      required: true,
      index: true,
    },
    previousStock: { type: Number, required: true },
    newStock: { type: Number, required: true },
    changeAmount: { type: Number, required: true },
    reason: {
      type: String,
      enum: [
        "ORDER_PLACED",
        "ORDER_CANCELLED",
        "MANUAL_ADJUSTMENT",
        "RESTOCK",
      ],
      required: true,
    },
    orderId: { type: Schema.Types.ObjectId, ref: "Order", default: null },
    changedBy: { type: Schema.Types.ObjectId, ref: "User", default: null },
    note: { type: String },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

export const InventoryHistory: Model<IInventoryHistory> =
  mongoose.models.InventoryHistory ||
  mongoose.model<IInventoryHistory>("InventoryHistory", InventoryHistorySchema);
