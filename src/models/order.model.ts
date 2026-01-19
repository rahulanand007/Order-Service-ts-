import mongoose, { HydratedDocument, InferSchemaType } from "mongoose";
import {
  CouponSourceEnum,
  DeliveryStatus,
  OrderStatus,
  PaymentStatus,
  StoreStatus,
  TransitionTypeEnums,
  UserAddressType,
} from "../api/v1/modules/order/order.enums";
import { getOrderProgressView } from "../api/v1/modules/order/order.utils/order.transition.map.util";
const { Schema } = mongoose;


export const orderItemSchema = new Schema(
  {
    productId: { type: String, required: true },
    variantId: { type: String },
    productName: { type: String, required: true },
    productImage: { type: String },
    quantity: { type: Number, required: true },
    unitPrice: { type: Number, required: true },
    totalPrice: { type: Number, required: true },
    productDiscount: { type: Number, default: 0 },
  },
  { _id: false }
);

const couponSchema = new Schema(
  {
    couponId: { type: String },
    couponCode: { type: String, required: true },
    discountValue: { type: Number, required: true },
    source: {
      type: String,
      enum: Object.values(CouponSourceEnum),
      required: true,
    },
    couponType: {
      type: String
    }
  },
  { _id: false }
);

const addressMetadataSchema = new Schema(
  {
    phone: String,
    userName: String,
    belongsTo:String,
    shopOrBuildingNo: String,
    floor: String,
    locality: String,
    city: String,
    state: String,
    pincode: String,
    country: String,
    landmark: String,
    addressType: {
      type: String,
      enum: Object.values(UserAddressType),
    },
    location: {
      coordinates: [],
    },
    user:{
      firstName: String,
      lastName: String
    }
  },
  { _id: false }
);

const paymentMetadataSchema = new Schema(
  {
    gateway: String,
    method: String,
    transactionId: String,
    paidAt: Date,
    currency: String,
    extra: Schema.Types.Mixed,
  },
  { _id: false }
);

export const OrderHistorySchema = new Schema({
  type: {
    type: String,
    enum: Object.values(TransitionTypeEnums),
    default: TransitionTypeEnums.ORDER,
    required: true,
  },
  status: {
    type: String,
    required: true,
  },
  changedAt: {
    type: Date,
    default: Date.now,
  },
  changedBy: {
    type: {
      type: String,
      default: "system",
    },
    changedById: {
      type: String,
    },
  },
  note: {
    type: String,
  },
});

const deliveryMetadataSchema = new Schema(
  {
    riderId: { type: String },
    name: { type: String },
    profilePhoto: {type: String},
  },
  { _id: false }
);


const orderSchema = new Schema(
  {
    correlationId: { type: String, index: true, required: true, unique: true },

    snowflakeId: { type: Number, required: true, unique: true, index: true },

    // Public human-readable ID
    horderId: { type: String, required: true, unique: true, index: true },

    userId: { type: String, index: true, required: true },
    shopId: { type: String, index: true, required: true },
    cartId: { type: String, required: true },

    shopImage: { type: String },
    shopMetadata: { type: Schema.Types.Mixed },

    addressId: { type: Schema.Types.ObjectId, required: true },
    addressMetadata: addressMetadataSchema,

    items: [orderItemSchema],

    coupon: { type: couponSchema, default: null },
    couponDiscount: { type: Number, default: 0 },

    totalDiscount: { type: Number, default: 0 }, //coupon + product discounts
    deliveryFee: { type: Number, default: 0 },
    platformFee: { type: Number, default: 0 },
    riderTip: { type: Number, default: 0 },
    cartHandlingFee: { type: Number, default: 0 },
    creditsUsed: {
      type: Number,
      default: 0,
    },
    taxes: {
      taxPercentage: { type: Number, default: 18 }, //NOTE placeholder for dynamic later
      taxAmount: { type: Number, default: 0 },
      taxBreakup: Schema.Types.Mixed,
    },
    subTotal: { type: Number, required: true },
    totalAmount: { type: Number, required: true },

    paymentId: { type: String },
    paymentMetadata: paymentMetadataSchema,

    deliveryMetadata: deliveryMetadataSchema,

    buyerNote: { type: String },
    isDeleted: { type: Boolean, default: false },

    notificationSent: { type: Boolean, default: false },

    cancellationReason: {
      type: String,
      default: null,
    },

    orderStatus: {
      type: String,
      enum: Object.values(OrderStatus),
      default: OrderStatus.PENDING,
      required: true,
    },

    storeStatus: {
      type: String,
      enum: Object.values(StoreStatus),
      default: StoreStatus.STORE_ASSIGNED, // assigned only after ORDER_CONFIRMED
    },

    deliveryStatus: {
      type: String,
      enum: Object.values(DeliveryStatus),
      default: DeliveryStatus.DELIVERY_PENDING,
    },

    paymentStatus: {
      type: String,
      enum: Object.values(PaymentStatus),
      default: PaymentStatus.PENDING,
    },

    statusHistory: [OrderHistorySchema],
    prescriptionImage: { type: String },
  },
  {
    timestamps: true,
  }
);

orderSchema.index({ createdAt: -1 });
orderSchema.index({userId:1,isDeleted:1});
orderSchema.index(
  { orderStatus: 1, paymentStatus: 1, createdAt: 1 }
);

orderSchema.virtual("status").get(function () {
  return getOrderProgressView(
    this.orderStatus,
    this.storeStatus,
    this.deliveryStatus,
    this.paymentStatus
  );
});
orderSchema.set("toJSON", { virtuals: true });
orderSchema.set("toObject", { virtuals: true });

export type OrderStatusVirtual = {
  status?: {
    overallStatus:string;
    progress: number;
    message:string
  };
};

export type addressMetadataType = InferSchemaType<typeof addressMetadataSchema>
export type orderDataType = InferSchemaType<typeof orderSchema>;
export type HydratedOrderDataType = HydratedDocument<orderDataType & OrderStatusVirtual>;

export default mongoose.model("Order", orderSchema);
