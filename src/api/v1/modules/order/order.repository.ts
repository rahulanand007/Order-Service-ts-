import mongoose, { ClientSession, ProjectionType, Types } from "mongoose";
import { httpStatusCode } from "../../../../constants/common.constants";
import { AppError } from "../../../../error/AppError";
import { OfflineOrder, OfflineOrderDocument } from "../../../../models/offlineOrder.model";
import Order, { HydratedOrderDataType } from "../../../../models/order.model";
import OrderDelay from "../../../../models/orderDelay.model";
import {
  ProductFeedback,
  RiderFeedback,
  ShopFeedback,
} from "../../../../models/orderFeadback.model";
import { OTP, OTP_FOR_APPLICATION } from "../../../../models/otp.model";
import { OrderMessage } from "./order.constants";
import { OrderStatus } from "./order.enums";
import {
  AddProductFeedbackDTO,
  AddRiderFeedbackDTO,
  AddShopFeedbackDTO,
  ChangedByType,
  CreateOrderInput,
  GetFeedbackResponseDTO,
  IOTP,
  OrderFilters,
  ProductFeedbackDTO,
  RiderFeedbackDTO,
  ShopFeedbackDTO,
  shopOrderFilters,
} from "./order.types";
import {
  canTransitWithDependencies,
  TransitionType,
} from "./order.utils/order.transition.map.util";

export const createOrderRepository = async (orderData: CreateOrderInput) => {
  const order = new Order(orderData);
  return await order.save();
};

export const deleteOrderByIdRepository = async (
  orderId: Types.ObjectId | string
) => {
  const deletedOrder = await Order.findByIdAndUpdate(
    orderId,
    { isDeleted: true },
    { new: true }
  );
  return deletedOrder;
};

export const findOrderByIdRepository = async (
  orderId: string | Types.ObjectId
) => {
  const objectId = new Types.ObjectId(orderId);

  const result = await Order.aggregate([
    {
      $match: {
        _id: objectId,
        isDeleted: false,
      },
    },
    {
      $lookup: {
        from: "otps",
        localField: "_id",
        foreignField: "orderId",
        as: "otps",
      },
    },
    {
      $addFields: {
        otps: {
          $arrayToObject: {
            $map: {
              input: "$otps",
              as: "otp",
              in: {
                k: "$$otp.application",
                v: "$$otp.otp",
              },
            },
          },
        },
      },
    },
  ]);

  return result[0] || null;
};

export const createOfflineOrderRepository = async (
  orderData: Partial<OfflineOrderDocument>
): Promise<OfflineOrderDocument> => {
  const created = await OfflineOrder.create(orderData);
  return created;
};

export const updateOrderRepository = async (
  orderId: string | Types.ObjectId,
  updatePayload: Record<string, unknown>,
  session?: ClientSession
) => {
  return Order.findByIdAndUpdate(orderId, updatePayload, { new: true,session });
};

export const findOrdersByFilterRepository = async (
  filters: OrderFilters | shopOrderFilters,
  skip: number,
  limit: number,
  sort: Record<string, 1 | -1>
) => {
  return await Order.find(filters).sort(sort).skip(skip).limit(limit);
};

export const countOrdersByFilterRepository = async (
  filters: OrderFilters | shopOrderFilters
) => {
  return await Order.countDocuments(filters);
};

export const getOrdersWithMetaRepository = async (
  filters: OrderFilters,
  skip: number,
  limit: number,
  sort: Record<string, 1 | -1>
) => {
  let applicationType: "USER" | "SHOP" | undefined;
  if (filters.userId) {
    applicationType = "USER";
  } else if (filters.shopId) {
    applicationType = "SHOP";
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const pipeline: any[] = [
    { $match: filters },
    {
      $facet: {
        data: [
          { $sort: sort },
          { $skip: skip },
          { $limit: limit },
          //OTP Lookup
          ...(applicationType
            ? [
              {
                $lookup: {
                  from: "otps",
                  let: { orderId: "$_id" },
                  pipeline: [
                    {
                      $match: {
                        $expr: { $eq: ["$orderId", "$$orderId"] },
                        application: applicationType,
                      },
                    },
                    { $project: { otp: 1, _id: 0 } },
                    { $sort: { createdAt: -1 } },
                    { $limit: 1 },
                  ],
                  as: "otpDetails",
                },
              },
              {
                $addFields: {
                  otp: { $arrayElemAt: ["$otpDetails.otp", 0] },
                },
              },
              { $project: { otpDetails: 0 } },
            ]
            : []),
        ],
        meta: [{ $count: "total" }],
      },
    },
    {
      $project: {
        data: 1,
        meta: { $ifNull: [{ $arrayElemAt: ["$meta", 0] }, { total: 0 }] },
      },
    },
  ];

  const result = await Order.aggregate(pipeline);
  return result;
};

export async function updateStatus({
  orderId,
  type,
  nextStatus,
  changeById,
  changedBy,
  session,
}: {
  orderId: string;
  type: TransitionType;
  nextStatus: string;
  changedBy?: ChangedByType;
  changeById?: string;
  session?: ClientSession
}) {
  const order = await Order.findById(orderId).session(session ?? null);
  if (!order)
    throw new AppError(httpStatusCode.NOT_FOUND, OrderMessage.ORDER_NOT_FOUND);
  type StatusKey =
    | "orderStatus"
    | "deliveryStatus"
    | "paymentStatus"
    | "storeStatus";
  const key = `${type.toLowerCase()}Status` as StatusKey;
  const currentStatus = order[key];
  const canTransit = canTransitWithDependencies({
    type,
    from: currentStatus,
    to: nextStatus,
    context: {
      storeStatus: order.storeStatus,
      deliveryStatus: order.deliveryStatus,
      paymentStatus: order.paymentStatus,
      orderStatus: order.orderStatus,
    },
  });

  if (!canTransit) {
    throw new AppError(
      httpStatusCode.BAD_REQUEST,
      `Invalid transition from ${currentStatus} to ${nextStatus}`,
      false
    );
  }
  if (order[key] === nextStatus) return order;
  (order[key] as string) = nextStatus;
  order.statusHistory.push({
    type,
    status: nextStatus,
    changedBy: { type: changedBy, changeById: changeById },
    changedAt: new Date(),
  });

  await order.save({session});
  return order;
};

/**
 * Retrieves recent orders from the database based on provided filters and optional projection.
 *
 * @async
 * @function getRecentOrdersRepository
 * @param {OrderFilters} filters - The MongoDB filter object to match orders.
 * @param {ProjectionType<HydratedOrderDataType>} [projection] - Optional MongoDB projection to specify which fields to include or exclude in the result.
 * @returns {Promise<HydratedOrderDataType[]>} Promise that resolves to an array of matching orders.
 *
 * @description
 * Uses the Mongoose `Order` model to query the database with the given filters
 * and projection. Returns all matching orders.
 */
export const getRecentOrdersRepository = async (filters: OrderFilters, projection?: ProjectionType<HydratedOrderDataType>) => {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  let projectStage: Record<string, any> = { userOtp: 1 };

if (projection && typeof projection === "object") {
  projectStage = { ...projection, userOtp: 1 };
}

const results = await Order.aggregate([
  { $match: filters },
  { $sort: { createdAt: -1 } },
  {
    $lookup: {
      from: "otps",
      let: { orderId: "$_id" },
      pipeline: [
        {
          $match: {
            $expr: {
              $and: [
                { $eq: ["$orderId", "$$orderId"] },
                { $eq: ["$application", OTP_FOR_APPLICATION.USER] }
              ]
            }
          }
        },
        { $project: { otp: 1, _id: 0 } }
      ],
      as: "userOtpData"
    }
  },
  {
    $addFields: {
      userOtp: { $arrayElemAt: ["$userOtpData.otp", 0] }
    }
  },
  { $project: projectStage }
]);

  return results as (HydratedOrderDataType & { userOtp?: string })[];
}

export async function addShopFeedbackRepo(
  data: AddShopFeedbackDTO
): Promise<ShopFeedbackDTO> {
  return await ShopFeedback.create(data);
}

export async function addRiderFeedbackRepo(
  data: AddRiderFeedbackDTO
): Promise<RiderFeedbackDTO> {
  return await RiderFeedback.create(data);
}
export async function addProductFeedbackRepo(
  data: AddProductFeedbackDTO
): Promise<ProductFeedbackDTO> {
  return await ProductFeedback.create(data);
}

export async function getFeedbackRepo(
  orderId: string
): Promise<GetFeedbackResponseDTO> {
  const oid = new mongoose.Types.ObjectId(orderId);

  const [shopFeedback, productFeedback, riderFeedback] = await Promise.all([
    ShopFeedback.find({ orderId: oid }).lean(),
    ProductFeedback.find({ orderId: oid }).lean(),
    RiderFeedback.find({ orderId: oid }).lean(),
  ]);

  return { shopFeedback, productFeedback, riderFeedback };
}

export async function createOtpAgainstOrder(
  orderId: string,
  otp: string,
  application: string
): Promise<void> {
  const otpData = {
    orderId: new mongoose.Types.ObjectId(orderId),
    otp,
    application,
  };
  await OTP.create(otpData);
}

export async function findOtpAgainstOrder(
  orderId: string,
  application: string
): Promise<IOTP | null> {
  return await OTP.findOne({ orderId: new mongoose.Types.ObjectId(orderId), application });
}

export async function findOrderByOrderIdAndRiderId(
  orderId: string,
): Promise<IOTP | null> {
  return await OTP.findOne({ orderId: new mongoose.Types.ObjectId(orderId)});
  // return await OTP.findOne({ orderId: new mongoose.Types.ObjectId(orderId), "deliveryMetadata.riderId": riderId });
}


export const createOrderDelayRepository = async (payload: {
  orderId: string | Types.ObjectId;
  shopId: string | Types.ObjectId;
  extraTime: number;
  reason?: string;
  expectedReadyAt: Date;
  createdBy: { type: string; id: string };
}) => {
  return await OrderDelay.create(payload);
};

export const getLatestOrderDelayByOrderIdRepository = async (
  orderId: string | Types.ObjectId
) => {
  return await OrderDelay.findOne({ orderId }).sort({ createdAt: -1 });
};

export const getUserOrderCountRepository = async (userId: string): Promise<number> => {
  const count = await Order.countDocuments({
    userId,
    orderStatus:{$in:[OrderStatus.ORDER_PLACED,OrderStatus.DELIVERED]},
    isDeleted: false,
  }).read("secondaryPreferred");

  return count;
};


export const updateOfflineOrderRepository = async (
  orderId: string | Types.ObjectId,
  updateData: Partial<OfflineOrderDocument>
): Promise<OfflineOrderDocument | null> => {

  return await OfflineOrder.findByIdAndUpdate(
    {_id:orderId},
    { $set: updateData },
    { new: true }
  );
};
