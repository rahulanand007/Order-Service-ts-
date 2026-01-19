import mongoose from "mongoose";
const { Schema } = mongoose;

/**
 * Rider Review Schema
 */
const riderFeedbackSchema = new Schema(
  {
    orderId: {
      type: Schema.Types.ObjectId,
      ref: "Order",
      required: true,
      index: true,
    },
    riderId: { type: String, required: true, index: true },
    userId: { type: String, required: true, index: true },
    rating: { type: Number, min: 1, max: 5, required: true },
    review: { type: String, maxlength: 1000 },
  },
  { timestamps: true }
);
riderFeedbackSchema.index({ orderId: 1, riderId: 1 }, { unique: true });

/**
 * Shop Review Schema
 */
const shopFeedbackSchema = new Schema(
  {
    orderId: {
      type: Schema.Types.ObjectId,
      ref: "Order",
      required: true,
      index: true,
    },
    shopId: { type: String, required: true, index: true },
    userId: { type: String, required: true, index: true },
    rating: { type: Number, min: 1, max: 5, required: true },
    review: { type: String, maxlength: 1000 },
  },
  { timestamps: true }
);
shopFeedbackSchema.index({ orderId: 1, shopId: 1 }, { unique: true });

/**
 * Product Review Schema
 */
const productFeedbackSchema = new Schema(
  {
    orderId: {
      type: Schema.Types.ObjectId,
      ref: "Order",
      required: true,
      index: true,
    },
    productId: { type: String, required: true, index: true },
    variantId: { type: String },
    userId: { type: String, required: true, index: true },
    rating: { type: Number, min: 1, max: 5, required: true },
    review: { type: String, maxlength: 1000 },
    images: [{ type: String }], // optional: product images uploaded by user if any
  },
  { timestamps: true }
);
productFeedbackSchema.index({ orderId: 1, productId: 1 }, { unique: true });

/**
 * Models
 */
const RiderFeedback = mongoose.model("RiderFeedback", riderFeedbackSchema);
const ShopFeedback = mongoose.model("ShopFeedback", shopFeedbackSchema);
const ProductFeedback = mongoose.model(
  "ProductFeedback",
  productFeedbackSchema
);

export { RiderFeedback, ShopFeedback, ProductFeedback };
