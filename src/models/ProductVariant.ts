import mongoose, { Schema, Document, Model } from "mongoose";

export interface IProductVariant extends Document {
  _id: mongoose.Types.ObjectId;
  productId: mongoose.Types.ObjectId;
  size: string;
  color: string;
  colorHex?: string;
  variantSku: string;
  stock: number;
  priceMinor?: number | null;
  image?: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const ProductVariantSchema = new Schema<IProductVariant>(
  {
    productId: {
      type: Schema.Types.ObjectId,
      ref: "Product",
      required: true,
      index: true,
    },
    size: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    color: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    colorHex: {
      type: String,
      trim: true,
    },
    variantSku: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true,
    },
    stock: {
      type: Number,
      required: true,
      min: 0,
      default: 0,
    },
    priceMinor: {
      type: Number,
      default: null,
      min: 0,
    },
    image: {
      type: String,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

ProductVariantSchema.index({ productId: 1, size: 1, color: 1 }, { unique: true });

export const ProductVariant: Model<IProductVariant> =
  mongoose.models.ProductVariant ||
  mongoose.model<IProductVariant>("ProductVariant", ProductVariantSchema);
