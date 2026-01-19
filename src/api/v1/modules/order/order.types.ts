/* eslint-disable @typescript-eslint/no-explicit-any */
import { Document, FilterQuery, Types } from "mongoose";
import { OTP_FOR_APPLICATION } from "../../../../models/otp.model";
import {
  DeliveryStatus,
  OrderStatus,
  PaymentStatus,
  PaymentStatusEnum,
  StoreStatus,
  TransitionTypeEnums,
} from "./order.enums";
import orderModel from "../../../../models/order.model";

export type ChangedByType = "admin" | "system" | "store" | "delivery" | "user";

export interface OrderItem {
  productId: string;
  variantId?: string;
  productName: string;
  productImage?: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  productDiscount?: number;
}

export interface inventoryPayloadDTO {
  storeId: string;
  productId: string;
  variantId?: string;
}

// export interface Coupon {
//   couponCode: string;
//   discountType: "percentage" | "value";
//   discountValue: number;
//   maxDiscountValue?: number;
//   source: "user" | "shop";
// }

export interface AddressMetadata {
  name?: string;
  phone?: string;
  street?: string;
  city?: string;
  state?: string;
  zipCode?: string;
  country?: string;
  landmark?: string;
}

interface ChangedBy {
  type: "admin" | "system";
  changedById: string;
}
export interface OrderStatusHistory {
  type: TransitionTypeEnums;
  status: string;
  changedAt?: Date;
  changedBy?: ChangedBy;
  note?: string;
}
export interface CouponSchema {
  couponId:string
  couponCode: string;
  discountValue: number;
  source: string;
  couponType?: string;
}
export interface CreateOrderInput {
  correlationId: string;
  userId: string;
  shopId: string;
  cartId: string;
  shopImage?: string;
  shopMetadata?: any;

  addressId: Types.ObjectId | string;
  addressMetadata?: AddressMetadata;

  items: OrderItem[];
  coupon?: CouponSchema;
  couponDiscount?: number;

  deliveryFee?: number;
  platformFee?: number;
  creditsUsed?: number;
  taxes: {
    taxPercentage: number;
    taxAmount: number;
    taxBreakup?: Record<string, any>;
  };
  riderTip?: number;
  productDiscount?: number;
  totalDiscount?: number;
  subTotal: number;
  totalAmount: number;

  paymentId?: string;
  paymentStatus?: PaymentStatusEnum;
  paymentMetadata?: any;

  deliveryMetadata?: {
    deliveryBoyId?: string;
    name?: string;
    phoneNumber?: string;
  };

  orderStatus?: OrderStatus;
  statusHistory?: OrderStatusHistory[];

  buyerNote?: string;
  isDeleted?: boolean;
  notificationSent?: boolean;
  prescriptionImage?: string;
}

export interface OrderCreatedEventPayload {
  orderId: string;
  userId: string;
  shopId: string;
  cartId: string;
  amount: number;
  correlationId: string;
  paymentStatus: string;
  orderStatus: string;
  taxes?: {
    taxAmount?: number;
    [key: string]: any;
  };
  deliveryFee?: number;
  platformFee?: number;
  cartHandlingFee?: number;
  items?: {
    productId: string;
    productName: string;
    productImage?: string;
    quantity: number;
    unitPrice: number;
    totalPrice: number;
    productDiscount?: number;
  }[];
  paymentMetadata: {
    gateway?: string;
    currency?: string;
  };
}

export interface OrderFilters {
  _id?: string | Types.ObjectId ;
  userId?: string;
  isDeleted?: boolean;
  orderStatus?: OrderStatus;
  paymentStatus?: PaymentStatus;
  storeStatus?: StoreStatus;
  deliveryStatus?: DeliveryStatus;
  shopId?: string;
  createdAt?: {
    $gte?: Date;
    $lte?: Date;
  };
}

export type shopOrderFilters = FilterQuery<typeof orderModel>;

export interface OrderEventPayload {
  type: string;
  orderId: string;
  data: Record<string, any>;
}

export interface RoutePayload {
  origin: string;
  destination: string;
  waypoint?: string;
};

export interface OrderUpdatePayload {
  // orderId: string;
  // correlationId: string;

  addressId?: string;
  addressMetadata?: {
    phone?: string;
    shopOrBuildingNo?: string;
    floor?: string;
    lacality?: string;
    city?: string;
    state?: string;
    pincode?: string;
    country?: string;
    landmark?: string;
    addressType?: string;
    location?: {
      coordinates?: number[];
    };
    user?: {
      firstName?: string;
      lastName?: string;
    };
  };

  items?: Array<{
    productId: string;
    variantId?: string;
    productName: string;
    productImage?: string;
    quantity: number;
    unitPrice: number;
    totalPrice: number;
    productDiscount?: number;
  }>;

  coupon?: {
    couponCode: string;
    discountValue: number;
    source: string;
  };
  couponDiscount?: number;
  totalDiscount?: number;
  deliveryFee?: number;
  platformFee?: number;
  riderTip?: number;
  cartHandlingFee?: number;
  taxes?: {
    taxPercentage?: number;
    taxAmount?: number;
    taxBreakup?: Record<string, any>;
  };
  subTotal?: number;
  totalAmount?: number;

  paymentId?: string;
  paymentStatus?: string;
  paymentMetadata?: {
    gateway?: string;
    method?: string;
    transactionId?: string;
    paidAt?: Date;
    currency?: string;
    extra?: Record<string, any>;
  };

  deliveryMetadata?: {
    riderId?: string;
    name?: string;
    profilePhoto?: string;
  };

  cancellationReason?: string;

  orderStatus?: string;
  statusHistory?: Array<{
    type?: string;
    status: string;
    changedAt?: Date;
    changedBy?: {
      type?: string;
      changedById?: string;
    };
    note?: string;
  }>;

  refundDetails?: {
    refundedAmount?: number;
    refundReason?: string;
    refundStatus?: string;
    refundedAt?: Date;
    refundTransactionId?: string;
  };

  buyerNote?: string;
  isDeleted?: boolean;
  notificationSent?: boolean;

  updatedAt?: Date;
}


export interface AddShopFeedbackDTO {
  orderId: string;
  shopId: string;
  userId: string;
  rating: number;
  review?: string;
}

export interface AddRiderFeedbackDTO {
  orderId: string;
  riderId: string;
  userId: string;
  rating: number;
  review?: string;
}
export interface AddProductFeedbackDTO {
  orderId: string;
  productId: string;
  variantId?: string;
  userId: string;
  rating: number;
  review?: string;
  images?: string[];
}

export interface AddOrderFeedbackDTO {
  riderFeedback?: {
    rating: number;
    review?: string;
  };
  shopFeedback?: {
    rating: number;
    review?: string;
  };
  productFeedback?: {
    rating: number;
    productId: string;
    variantId?: string;
    review?: string;
    images?: string[];
  }[];
}

export interface RiderFeedbackDTO {
  orderId: Types.ObjectId;
  riderId: string;
  userId: string;
  rating: number;
  review?: string | null;
  createdAt: Date | string;
  updatedAt: Date | string;
}

export interface ShopFeedbackDTO {
  orderId: Types.ObjectId;
  shopId: string;
  userId: string;
  rating: number;
  review?: string | null;
  createdAt: Date | string;
  updatedAt: Date | string;
}

export interface ProductFeedbackDTO {
  orderId: Types.ObjectId;
  productId: string;
  variantId?: string | null;
  userId: string;
  rating: number;
  review?: string | null;
  images?: string[];
  createdAt: Date | string;
  updatedAt: Date | string;
}

export interface GetFeedbackResponseDTO {
  shopFeedback: ShopFeedbackDTO[];
  productFeedback: ProductFeedbackDTO[];
  riderFeedback: RiderFeedbackDTO[];
}


export interface IOTP extends Document {
  orderId: Types.ObjectId;
  otp: string;
  application: OTP_FOR_APPLICATION;
  createdAt: Date;
  updatedAt: Date;
}

