import mongoose from "mongoose";
import { z } from "zod";
import { OTP_FOR_APPLICATION } from "../../../../models/otp.model";
import {
  ChangeByType,
  CouponSourceEnum,
  DeliveryStatus,
  OrderOverAllStatus,
  OrderStatus,
  OrderStatusEnum,
  PaymentStatus,
  PaymentStatusEnum,
  // RefundStatusEnum,
  StoreStatus,
  TransitionTypeEnums,
} from "./order.enums";

const orderStatusEnumZod = z.enum([
  OrderStatusEnum.Created,
  OrderStatusEnum.Confirmed,
  OrderStatusEnum.Cancelled,
  OrderStatusEnum.Refunded,
  OrderStatusEnum.Processing,
  OrderStatusEnum.Shipped,
  OrderStatusEnum.Delivered,
] as const);

const paymentStatusEnumZod = z.enum([
  PaymentStatusEnum.Pending,
  PaymentStatusEnum.Completed,
  PaymentStatusEnum.Failed,
] as const);

// const refundStatusEnumZod = z.enum([
//   RefundStatusEnum.Requested,
//   RefundStatusEnum.Processing,
//   RefundStatusEnum.Completed,
//   RefundStatusEnum.Failed,
// ] as const);

const couponSourceEnumZod = z.enum([
  CouponSourceEnum.User,
  CouponSourceEnum.Shop,
] as const);

const sortOrderEnumZod = z.enum(["asc", "desc"]);

export const createOrderZodSchema = z.object({
  correlationId: z.string().min(1, "correlationId is required"),
  userId: z.string().min(1, "userId is required"),
  shopId: z.string().min(1, "shopId is required"),
  cartId: z.string().min(1, "cartId is required"),

  addressId: z.string().min(1, "addressId is required"),
  addressMetadata: z
    .object({
      name: z.string().optional(),
      phone: z.string().optional(),
      street: z.string().optional(),
      city: z.string().optional(),
      state: z.string().optional(),
      zipCode: z.string().optional(),
      country: z.string().optional(),
      landmark: z.string().optional(),
    })
    .optional(),

  coupon: z
    .object({
      couponCode: z.string().min(1),
      discountValue: z.number().nonnegative(),
      source: couponSourceEnumZod,
    })
    .optional(),

  buyerNote: z.string().optional(),
  totalAmount: z.number(),
});

export const orderUpdateZodSchema = z.object({
  orderStatus: orderStatusEnumZod.optional(),
  statusNote: z.string().optional(),

  addressId: z.string().optional(),
  addressMetadata: z
    .object({
      name: z.string().optional(),
      phone: z.string().optional(),
      street: z.string().optional(),
      city: z.string().optional(),
      state: z.string().optional(),
      zipCode: z.string().optional(),
      country: z.string().optional(),
      landmark: z.string().optional(),
    })
    .optional(),

  items: z
    .array(
      z.object({
        productId: z.string(),
        productName: z.string(),
        productImage: z.string().optional(),
        quantity: z.number(),
        unitPrice: z.number(),
        totalPrice: z.number(),
        productDiscount: z.number().optional(),
      })
    )
    .optional(),

  coupon: z
    .object({
      couponCode: z.string(),
      discountValue: z.number(),
      source: z.string(),
    })
    .optional(),
  couponDiscount: z.number().optional(),
  totalDiscount: z.number().optional(),
  deliveryFee: z.number().optional(),
  platformFee: z.number().optional(),
  subTotal: z.number().optional(),
  totalAmount: z.number().optional(),

  paymentId: z.string().optional(),
  paymentStatus: paymentStatusEnumZod.optional(),
  paymentMetadata: z
    .object({
      gateway: z.string().optional(),
      method: z.string().optional(),
      transactionId: z.string().optional(),
      paidAt: z.date().optional(),
      currency: z.string().optional(),
      extra: z.record(z.any()).optional(),
      taxes: z
        .object({
          taxPercentage: z.number().optional(),
          taxAmount: z.number().optional(),
          taxBreakup: z.record(z.any()).optional(),
        })
        .optional(),
    })
    .optional(),

  deliveryMetadata: z
    .object({
      deliveryBoyId: z.string().optional(),
      name: z.string().optional(),
      phoneNumber: z.string().optional(),
    })
    .optional(),

  orderStatusHistory: z
    .array(
      z.object({
        status: z.string(),
        updatedAt: z.date().optional(),
        note: z.string().optional(),
      })
    )
    .optional(),

  // refundDetails: z
  //   .object({
  //     refundedAmount: z.number().optional(),
  //     refundReason: z.string().optional(),
  //     refundStatus: refundStatusEnumZod.optional(),
  //     refundedAt: z.date().optional(),
  //     refundTransactionId: z.string().optional(),
  //   })
  //   .optional(),

  buyerNote: z.string().optional(),
  isDeleted: z.boolean().optional(),
  notificationSent: z.boolean().optional(),
  updatedAt: z.date().optional(),
});

export const orderIdParamSchema = z.object({
  orderId: z.string().min(1, "orderId is required"),
});

export const userIdParamSchema = z.object({
  userId: z.string().min(1, "userId is required"),
});

export const userIdHeaderSchema = z.object({
  "x-user-id": z.string().min(1, "x-user-id header is required"),
});

export const shopIdParamsSchema = z.object({
  shopId: z.string().min(1, "shopId is required"),
});

export const getAllOrdersQuerySchema = z
  .object({
    page: z
      .string()
      .optional()
      .refine((val) => val === undefined || !isNaN(Number(val)), {
        message: "page must be a number",
      }),

    limit: z
      .string()
      .optional()
      .refine((val) => val === undefined || !isNaN(Number(val)), {
        message: "limit must be a number",
      }),

    orderStatus: orderStatusEnumZod.optional(),

    paymentStatus: paymentStatusEnumZod.optional(),

    userId: z.string().optional(),

    shopId: z.string().optional(),

    isDeleted: z
      .union([z.literal("true"), z.literal("false")])
      .optional()
      .transform((val) => val === "true"),

    sortBy: z.string().optional(),

    sortOrder: sortOrderEnumZod.optional().default("desc"),
  })
  .strict();

export const getShopOrdersQuerySchema = z
  .object({
    page: z
      .string()
      .optional()
      .refine((val) => val === undefined || !isNaN(Number(val)), {
        message: "page must be a number",
      }),

    limit: z
      .string()
      .optional()
      .refine((val) => val === undefined || !isNaN(Number(val)), {
        message: "limit must be a number",
      }),

    orderStatus: z.nativeEnum(OrderStatus).optional(),
    paymentStatus: z.nativeEnum(PaymentStatus).optional(),
    deliveryStatus: z.nativeEnum(DeliveryStatus).optional(),
    storeStatus: z.nativeEnum(StoreStatus).optional(),
    status: z.nativeEnum(OrderOverAllStatus).optional(),
    startDate: z
      .string()
      .optional()
      .refine((val) => val === undefined || !isNaN(Date.parse(val)), {
        message: "Invalid startDate format",
      }),

    endDate: z
      .string()
      .optional()
      .refine((val) => val === undefined || !isNaN(Date.parse(val)), {
        message: "Invalid endDate format",
      }),

    sortBy: z.string().optional(),

    sortOrder: sortOrderEnumZod.optional().default("desc"),
  })
  .strict();

export const getUserOrdersQuerySchema = z
  .object({
    page: z
      .string()
      .optional()
      .refine((val) => val === undefined || !isNaN(Number(val)), {
        message: "page must be a number",
      }),

    limit: z
      .string()
      .optional()
      .refine((val) => val === undefined || !isNaN(Number(val)), {
        message: "limit must be a number",
      }),

    orderStatus: z.nativeEnum(OrderStatus).optional(),
    paymentStatus: z.nativeEnum(PaymentStatus).optional(),
    status: z.nativeEnum(OrderOverAllStatus).optional(),
  })
  .strict();

export const userIdParamsSchema = z.object({
  userId: z.string().min(1, "userId is required"),
});

export const orderIdParamsSchema = z.object({
  orderId: z.string().min(1, "orderId is required"),
});

export const updateOrderStatusSchema = z
  .object({
    type: z.nativeEnum(TransitionTypeEnums),
    status: z.string(), // We'll refine this manually based on type
    changeById: z.string().optional(),
    changedBy: z
      .nativeEnum(ChangeByType)
      .optional()
      .default(ChangeByType.SYSTEM),
  })
  .superRefine((data, ctx) => {
    if (!data.status) return;

    const validStatuses = {
      [TransitionTypeEnums.ORDER]: Object.values(OrderStatus),
      [TransitionTypeEnums.STORE]: Object.values(StoreStatus),
      [TransitionTypeEnums.DELIVERY]: Object.values(DeliveryStatus),
      [TransitionTypeEnums.PAYMENT]: Object.values(PaymentStatus),
    };

    const allowedStatuses = validStatuses[data.type];

    if (!allowedStatuses.includes(data.status as never)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["status"],
        message: `Status must be one of: ${allowedStatuses.join(", ")} for transition type ${data.type}`,
      });
    }
  });

export const isValidObjectId = (id: string) =>
  mongoose.Types.ObjectId.isValid(id);

export const orderRatingSchemaBody = z
  .object({
    riderFeedback: z
      .object({
        rating: z.number().min(0).max(5),
        review: z.string().trim().min(3).max(1000).optional(),
      })
      .optional(),

    shopFeedback: z
      .object({
        rating: z.number().min(0).max(5),
        review: z.string().trim().min(3).max(1000).optional(),
      })
      .optional(),

    productFeedback: z
      .array(
        z.object({
          rating: z.number().min(0).max(5),
          productId: z
            .string()
            .min(1)
            .refine(isValidObjectId, { message: "Invalid Product Id" }),
          variantId: z
            .string()
            .optional()
            .refine((val) => !val || isValidObjectId(val), {
              message: "Invalid Variant Id",
            }),
          review: z.string().trim().min(3).max(1000).optional(),
          images: z.array(z.string()).optional(),
        })
      )
      .optional(),
  })
  .strict();

export const getRecentOrderSchema = {
  body: z.object({}).strict(),
  params: z.object({}).strict(),
  query: z.object({
    userId: z.string().min(1, "userId is required"),
    orderId: z.string().min(1, "orderId is required").optional(),
  }).strict(),
};

const objectIdSchema = z
  .string()
  .regex(/^[0-9a-fA-F]{24}$/, "Invalid Id");

export const verifyOtpSchema = {
  body: z.object({
    // riderId: objectIdSchema,
    orderId: objectIdSchema,
    application: z.nativeEnum(OTP_FOR_APPLICATION),
    // otp: z.string({ message: "otp is required" }).length(4, "otp must be 4 digits"),
  }).strict(),
  params: z.object({}).strict(),
  query: z.object({}).strict(),
};

export const cancelOrderSchema = {
  body: z.object({
    orderId: z.string().min(24, "Invalid orderId").max(24, "Invalid orderId"),
    cancelledBy: z.enum(["admin", "system", "store", "delivery", "user"]),
    updatePayload: z.object({
      cancellationReason: z.string().min(3, "Reason is too short"),
    }).optional(),
  })
}

export const addDelayZodSchema = {
  params: z.object({
    orderId: z.string().min(24, "Invalid orderId").max(24, "Invalid orderId"),
  }),
  body: z.object({
    extraTime: z.number().min(1, "Extra time must be at least 1 minute"),
    reason: z.string().min(3, "Reason must be at least 3 characters").optional(),
  }),
};


