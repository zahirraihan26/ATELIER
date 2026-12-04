import mongoose, { Schema, Document, Model } from "mongoose";

export type OrderStatus =
  | "PENDING"
  | "CONFIRMED"
  | "PROCESSING"
  | "SHIPPED"
  | "DELIVERED"
  | "CANCELLED"
  | "RETURN_REQUESTED"
  | "RETURNED";

export type PaymentStatus =
  | "UNPAID"
  | "PENDING"
  | "PAID"
  | "FAILED"
  | "REFUNDED";

export type PaymentMethod = "COD" | "STRIPE" | "SSLCOMMERZ";
export type DeliveryMethod = "INSIDE_DHAKA" | "OUTSIDE_DHAKA";

export interface IOrderItem {
  productId: mongoose.Types.ObjectId;
  variantId: mongoose.Types.ObjectId;
  productName: string;
  productSlug: string;
  productImage?: string;
  variantSku: string;
  size: string;
  color: string;
  unitPriceMinor: number;
  quantity: number;
  totalPriceMinor: number;
}

export interface IShippingAddressSnapshot {
  fullName: string;
  phone: string;
  email: string;
  district: string;
  city: string;
  area: string;
  detailedAddress: string;
  postalCode?: string;
  deliveryInstructions?: string;
}

export interface IOrderStatusTimeline {
  status: OrderStatus;
  note?: string;
  changedAt: Date;
}

export interface IOrder extends Document {
  _id: mongoose.Types.ObjectId;
  orderNumber: string;
  userId?: mongoose.Types.ObjectId | null;
  guestEmail?: string;
  items: IOrderItem[];
  shippingAddress: IShippingAddressSnapshot;
  deliveryMethod: DeliveryMethod;
  subtotalMinor: number;
  discountMinor: number;
  deliveryChargeMinor: number;
  totalMinor: number;
  couponCode?: string | null;
  couponId?: mongoose.Types.ObjectId | null;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  orderStatus: OrderStatus;
  timeline: IOrderStatusTimeline[];
  createdAt: Date;
  updatedAt: Date;
}

const OrderItemSchema = new Schema<IOrderItem>(
  {
    productId: { type: Schema.Types.ObjectId, ref: "Product", required: true },
    variantId: {
      type: Schema.Types.ObjectId,
      ref: "ProductVariant",
      required: true,
    },
    productName: { type: String, required: true },
    productSlug: { type: String, required: true },
    productImage: { type: String },
    variantSku: { type: String, required: true },
    size: { type: String, required: true },
    color: { type: String, required: true },
    unitPriceMinor: { type: Number, required: true, min: 0 },
    quantity: { type: Number, required: true, min: 1 },
    totalPriceMinor: { type: Number, required: true, min: 0 },
  },
  { _id: false }
);

const ShippingAddressSnapshotSchema = new Schema<IShippingAddressSnapshot>(
  {
    fullName: { type: String, required: true },
    phone: { type: String, required: true },
    email: { type: String, required: true },
    district: { type: String, required: true },
    city: { type: String, required: true },
    area: { type: String, required: true },
    detailedAddress: { type: String, required: true },
    postalCode: { type: String },
    deliveryInstructions: { type: String },
  },
  { _id: false }
);

const OrderStatusTimelineSchema = new Schema<IOrderStatusTimeline>(
  {
    status: {
      type: String,
      enum: [
        "PENDING",
        "CONFIRMED",
        "PROCESSING",
        "SHIPPED",
        "DELIVERED",
        "CANCELLED",
        "RETURN_REQUESTED",
        "RETURNED",
      ],
      required: true,
    },
    note: { type: String },
    changedAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const OrderSchema = new Schema<IOrder>(
  {
    orderNumber: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      default: null,
      index: true,
    },
    guestEmail: {
      type: String,
      lowercase: true,
      trim: true,
    },
    items: {
      type: [OrderItemSchema],
      required: true,
    },
    shippingAddress: {
      type: ShippingAddressSnapshotSchema,
      required: true,
    },
    deliveryMethod: {
      type: String,
      enum: ["INSIDE_DHAKA", "OUTSIDE_DHAKA"],
      required: true,
    },
    subtotalMinor: { type: Number, required: true, min: 0 },
    discountMinor: { type: Number, default: 0, min: 0 },
    deliveryChargeMinor: { type: Number, required: true, min: 0 },
    totalMinor: { type: Number, required: true, min: 0 },
    couponCode: { type: String, default: null },
    couponId: {
      type: Schema.Types.ObjectId,
      ref: "Coupon",
      default: null,
    },
    paymentMethod: {
      type: String,
      enum: ["COD", "STRIPE", "SSLCOMMERZ"],
      required: true,
    },
    paymentStatus: {
      type: String,
      enum: ["UNPAID", "PENDING", "PAID", "FAILED", "REFUNDED"],
      default: "UNPAID",
      index: true,
    },
    orderStatus: {
      type: String,
      enum: [
        "PENDING",
        "CONFIRMED",
        "PROCESSING",
        "SHIPPED",
        "DELIVERED",
        "CANCELLED",
        "RETURN_REQUESTED",
        "RETURNED",
      ],
      default: "PENDING",
      index: true,
    },
    timeline: {
      type: [OrderStatusTimelineSchema],
      default: [],
    },
  },
  { timestamps: true }
);

export const Order: Model<IOrder> =
  mongoose.models.Order || mongoose.model<IOrder>("Order", OrderSchema);
