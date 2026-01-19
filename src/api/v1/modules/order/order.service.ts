import mongoose, { ClientSession, ProjectionType, Types } from "mongoose";
import { httpStatusCode } from "../../../../constants/common.constants";
import { AppError } from "../../../../error/AppError";
import {
  DeliveryStatus,
  OrderOverAllStatus,
  OrderStatus,
  PaymentStatus,
  PaymentStatusEnum,
  StoreStatus,
  TransitionTypeEnums,
} from "./order.enums";
import {
  addProductFeedbackRepo,
  addRiderFeedbackRepo,
  addShopFeedbackRepo,
  createOfflineOrderRepository,
  createOrderDelayRepository,
  createOrderRepository,
  createOtpAgainstOrder,
  deleteOrderByIdRepository,
  findOrderByIdRepository,
  getFeedbackRepo,
  getLatestOrderDelayByOrderIdRepository,
  getOrdersWithMetaRepository,
  getRecentOrdersRepository,
  getUserOrderCountRepository,
  updateOfflineOrderRepository,
  updateOrderRepository,
  updateStatus
} from "./order.repository";
import {
  AddOrderFeedbackDTO,
  ChangedByType,
  OrderFilters,
  shopOrderFilters
} from "./order.types";

import { messageConstants } from "../../../../constants/order.constants";
import { deliveryClient } from "../../../../integrations/delivery/delivery.client";
import { publishRiderRatingFromOrderToCommunication } from "../../../../messageBrokers/producers/publishDeliveryRatingFromOrderToCommunication";
import { publishOrderAcceptedStoreToCommunication } from "../../../../messageBrokers/producers/publishOrderAcceptedStoreCommunication";
import { publishOrderConfirmedToCommunication } from "../../../../messageBrokers/producers/publishOrderConfirmedCommunication";
import { publishOrderConfirmToInventory } from "../../../../messageBrokers/producers/publishOrderConfirmToInventory";
import { publishOrderCouponRecordRedemptionToUserShop } from "../../../../messageBrokers/producers/publishOrderCouponRecordRedemptionToUserShop";
import { publishOrderDeliveredCommunication } from "../../../../messageBrokers/producers/publishOrderDeliveredCommunication";
import { publishOrderDeliveredDelivery } from "../../../../messageBrokers/producers/publishOrderDeliveredDelivery";
import { publishOrderDeliveryAcceptedToCommunication } from "../../../../messageBrokers/producers/publishOrderDeliveryAcceptedCommunication";
import { publishOrderDeliveryArrivedStoreCommunication } from "../../../../messageBrokers/producers/publishOrderDeliveryArrivedStoreCommunication";
import { publishOrderDeliveryArrivedUserToCommunication } from "../../../../messageBrokers/producers/publishOrderDeliveryArrivedUserCommunication";
import { publishOrderPickedCommunication } from "../../../../messageBrokers/producers/publishOrderPickedCommunication";
import { publishOrderReadyForPickupToCommunication } from "../../../../messageBrokers/producers/publishOrderReadyForPickupCommunication";
import { publishOrderStoreCancelledToCommunication } from "../../../../messageBrokers/producers/publishOrderStoreCancelledToCommunication";
import { publishOrderUserCancelledToCommunication } from "../../../../messageBrokers/producers/publishOrderUserCancelledToCommunication";
import { publishOrderUserCancelledToDelivery } from "../../../../messageBrokers/producers/publishOrderUserCancelledToDelivery";
import { publishShopRatingFromOrderToCommunication } from "../../../../messageBrokers/producers/publishShopRatingFromOrderToCommunication";
import { publishStoreAcceptedOrderDelivery } from "../../../../messageBrokers/producers/publishStoreAcceptedOrderDelivery";
import { OfflineOrderDocument, PaymentMode } from "../../../../models/offlineOrder.model";
import {
  HydratedOrderDataType,
  orderDataType,
} from "../../../../models/order.model";
import { OTP_FOR_APPLICATION } from "../../../../models/otp.model";
import { decrementRedisUserOrderCount, upsertUserOrderCountCache } from "../../../../redis/functions/userOrderRedisService";
import { redisRepositoryOperations } from "../../../../redis/operations/repositoryOperations";
import { orderEtaRepository } from "../../../../redis/schema/orderEta.schema";
import { recordAnyType } from "../../../../types/any.type";
import { getOrderIdGenerator } from "../../../../utils/orderIdGenerator";
import {
  getPaginationOptions,
  getTotalPages,
} from "../../../../utils/pagination.util";
import { OrderMessage } from "./order.constants";
import {
  getFiltersForOverallStatus,
  getOrderProgressView,
  storeStatusMessage,
  TransitionType,
} from "./order.utils/order.transition.map.util";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const createOrderService = async (body: any) => {
  const {
    correlationId,
    userId,
    shopId,
    shopMetadata,
    cartId,
    items,
    addressId,
    addressMetadata,
    subTotal,
    totalAmount,
    coupon,
    couponDiscount,
    paymentMetadata,
    buyerNote,
    creditsUsed = 0,
    platformFee = 0,
    deliveryFee = 0,
    cartHandlingFee = 0,
    totalDiscount = 0,
    taxes = { taxPercentage: 0, taxAmount: 0 },
    prescriptionImage
  } = body;

  if (!correlationId) {
    throw new Error("correlationId is required");
  }
  if (!correlationId) {
    throw new Error("correlationId is required");
  }

  const orderIdGenerator = getOrderIdGenerator();
  const { snowflakeId, humanReadableId } = orderIdGenerator.generatePair("ORD");

  const orderData = {
    correlationId,
    snowflakeId,
    horderId: humanReadableId,
    userId,
    shopId,
    shopMetadata,
    cartId,
    addressId,
    addressMetadata,
    items,
    coupon,
    couponDiscount,
    totalDiscount,
    deliveryFee,
    platformFee,
    cartHandlingFee,
    creditsUsed,
    subTotal,
    totalAmount,
    taxes,
    paymentStatus: PaymentStatusEnum.Pending,
    paymentMetadata,
    orderStatus: OrderStatus.PENDING,
    statusHistory: [
      {
        status: OrderStatus.PENDING,
        type: TransitionTypeEnums.ORDER,
      },
    ],
    buyerNote,
    prescriptionImage
  };

  const order = await createOrderRepository(orderData);
  return order;
};

/**
 * Create an Offline order.
 * Accepts a minimal payload (many fields optional) and returns the persisted offline order.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const createOfflineOrderService = async (body: any): Promise<OfflineOrderDocument> => {
  const {
    correlationId,
    userId,
    shopId,
    cartId,
    items,
    totalItems,
    totalPrice,
    discountAmount = 0,
    totalAmount,
    couponCode = null,
    paymentMode = PaymentMode.CASH,
    paymentStatus,
    posMetadata = {},
    orderStatus,
  } = body;


  // Generate snowflake/human id pair - prefix "OFF"
  const orderIdGenerator = getOrderIdGenerator();
  const { snowflakeId, humanReadableId } = orderIdGenerator.generatePair('OFF');

  const finalPaymentStatus = paymentStatus ?? PaymentStatus.COMPLETED;
  const finalOrderStatus =
    orderStatus ?? OrderOverAllStatus.DELIVERED;


  const orderData = {
    correlationId,
    snowflakeId: Number(snowflakeId),
    horderId: humanReadableId,
    userId,
    shopId,
    cartId,
    items,
    totalItems,
    totalPrice,
    discountAmount,
    totalAmount,
    couponCode,
    paymentMode,
    paymentStatus: finalPaymentStatus,
    posMetadata: {
      cashierId: posMetadata.cashierId ?? null,
      terminalId: posMetadata.terminalId ?? null,
      walkInCustomerName: posMetadata.walkInCustomerName ?? null,
      invoiceNumber: posMetadata.invoiceNumber ?? null,
      remarks: posMetadata.remarks ?? null,
    },
    orderStatus: finalOrderStatus,
  };

  const order = await createOfflineOrderRepository(orderData);
  return order;
};


export const updateOrderService = async (
  orderId: string | Types.ObjectId,
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  updatePayload: Record<string, any>
) => {
  const id =
    typeof orderId === "string" ? new Types.ObjectId(orderId) : orderId;
  const existingOrder = await findOrderByIdRepository(id);

  if (!existingOrder) {
    throw new AppError(httpStatusCode.NOT_FOUND, "Order not found");
  }

  if (
    updatePayload.orderStatus &&
    updatePayload.orderStatus !== existingOrder.orderStatus
  ) {
    existingOrder.statusHistory.push({
      type: TransitionTypeEnums.PAYMENT,
      status: updatePayload.orderStatus,
      note: updatePayload.statusNote || undefined,
    });

    updatePayload.orderStatusHistory = existingOrder.statusHistory;
  }

  const updatedOrder = await updateOrderRepository(id, updatePayload);
  return updatedOrder;
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const getAllOrdersByUserService = async (userId: string, query: any) => {
  const { page, limit, sort, skip } = getPaginationOptions(query);

  const filters: OrderFilters = {
    userId,
    isDeleted: false,
  };
  if (query.status as OrderOverAllStatus) {
    if (query.status === OrderOverAllStatus.PAYMENT_PENDING) {
      filters.paymentStatus = PaymentStatus.PENDING;
    }
    if (query.status === OrderOverAllStatus.ORDER_PLACED) {
      filters.orderStatus = OrderStatus.ORDER_PLACED;
    }
    // if (query.status === OrderOverAllStatus.ORDER_CONFIRMED) {
    //     filters.orderStatus = OrderStatus.ORDER_CONFIRMED;
    // }
    if (query.status === OrderOverAllStatus.STORE_ACCEPTED) {
      filters.storeStatus = StoreStatus.STORE_ACCEPTED;
    }
    // if (query.status === OrderOverAllStatus.PREPARING_ORDER) {
    //     filters.storeStatus = StoreStatus.PREPARING_ORDER;
    // }
    if (query.status === OrderOverAllStatus.READY_FOR_PICKUP) {
      filters.storeStatus = StoreStatus.READY_FOR_PICKUP;
    }
    if (query.status === OrderOverAllStatus.DELIVERY_ARRIVED_STORE) {
      filters.deliveryStatus = DeliveryStatus.DELIVERY_ARRIVED_STORE;
    }
    if (query.status === OrderOverAllStatus.DELIVERY_PICKED) {
      filters.deliveryStatus = DeliveryStatus.DELIVERY_PICKED;
    }
    // if (query.status === OrderOverAllStatus.IN_TRANSIT) {
    //     filters.deliveryStatus = DeliveryStatus.IN_TRANSIT;
    // }
    if (query.status === OrderOverAllStatus.DELIVERY_ARRIVED_USER) {
      filters.deliveryStatus = DeliveryStatus.DELIVERY_ARRIVED_USER;
    }
    if (query.status === OrderOverAllStatus.DELIVERY_FAILED) {
      filters.deliveryStatus = DeliveryStatus.DELIVERY_FAILED;
    }
    if (query.status === OrderOverAllStatus.DELIVERED) {
      filters.orderStatus = OrderStatus.DELIVERED;
    }
  }
  if (query.orderStatus) filters.orderStatus = query.orderStatus;
  if (query.paymentStatus) filters.paymentStatus = query.paymentStatus;

  const result = await getOrdersWithMetaRepository(filters, skip, limit, sort);
  const { data, meta } = result[0] || {};

  return {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    result: data.map((order: any) => {
      return {
        ...order,
        status: getOrderProgressView(
          order.orderStatus,
          order.storeStatus,
          order.deliveryStatus,
          order.paymentStatus
        ),
      };
    }),
    count: meta?.total || 0,
    page,
    limit,
    totalPages: getTotalPages(meta?.total || 0, limit),
  };
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const getAllOrdersByShopService = async (shopId: string, query: any) => {
  const { page, limit, sort, skip } = getPaginationOptions(query);

  const filters: shopOrderFilters = {
    shopId,
    isDeleted: false,
  };

  // Exclude cancelled orders by default
  if (!query.status && !query.orderStatus) {
    filters.orderStatus = {
      $nin: [
        OrderStatus.PENDING,
        OrderStatus.CANCELLED_BY_USER,
        OrderStatus.CANCELLED_BY_SYSTEM,
        OrderStatus.FAILED
      ]
    };
  }

  if (query.status) {
    Object.assign(filters, getFiltersForOverallStatus(query.status));
  }

  if (query.orderStatus !== undefined) filters.orderStatus = query.orderStatus;
  if (query.paymentStatus !== undefined) filters.paymentStatus = query.paymentStatus;
  if (query.storeStatus !== undefined) filters.storeStatus = query.storeStatus;
  if (query.deliveryStatus !== undefined) filters.deliveryStatus = query.deliveryStatus;
  if (query.startDate || query.endDate) {
    filters.createdAt = {};
    if (query.startDate) filters.createdAt.$gte = new Date(query.startDate);
    if (query.endDate) filters.createdAt.$lte = new Date(query.endDate);
  }

  const result = await getOrdersWithMetaRepository(filters, skip, limit, sort);
  const { data, meta } = result[0] || {};

  return {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    result: data.map((order: any) => {
      return {
        ...order,
        status: getOrderProgressView(
          order.orderStatus,
          order.storeStatus,
          order.deliveryStatus,
          order.paymentStatus
        ),
      };
    }),
    count: meta?.total || 0,
    page,
    limit,
    totalPages: getTotalPages(meta?.total || 0, limit),
  };
};

// Admin Facing endpoint
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const getAllOrdersService = async (query: any) => {
  const { page, limit, sort, skip } = getPaginationOptions(query);

  const filters: OrderFilters = {};

  if (query.userId) filters.userId = query.userId;
  if (query.shopId) filters.shopId = query.shopId;
  if (query.orderStatus) filters.orderStatus = query.orderStatus;
  if (query.paymentStatus) filters.paymentStatus = query.paymentStatus;
  if (query.isDeleted !== undefined) {
    filters.isDeleted = query.isDeleted === "true";
  }

  if (query.startDate || query.endDate) {
    filters.createdAt = {};
    if (query.startDate) {
      filters.createdAt.$gte = new Date(query.startDate);
    }
    if (query.endDate) {
      filters.createdAt.$lte = new Date(query.endDate);
    }
  }

  const result = await getOrdersWithMetaRepository(filters, skip, limit, sort);
  const { data, meta } = result[0] || {};
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const transformedOrders = data.map((order: any) => {
    return {
      ...order,
      status: getOrderProgressView(
        order.orderStatus,
        order.storeStatus,
        order.deliveryStatus,
        order.paymentStatus
      ),
    };
  });
  return {
    result: transformedOrders,
    count: meta?.total || 0,
    page,
    limit,
    totalPages: getTotalPages(meta?.total || 0, limit),
  };
};

export const getOrderByIdService = async (orderId: Types.ObjectId | string) => {
  const order = await findOrderByIdRepository(orderId);

  if (!order) {
    throw new AppError(httpStatusCode.NOT_FOUND, messageConstants.ORDER_NOT_FOUND);
  }

  return {
    ...order, status: getOrderProgressView(
      order.orderStatus,
      order.storeStatus,
      order.deliveryStatus,
      order.paymentStatus
    ),
  };
};

export const deleteOrderByIdService = async (
  orderId: Types.ObjectId | string
) => {
  const deleted = await deleteOrderByIdRepository(orderId);
  return deleted;
};

export async function updateOrderStatus({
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
  session?: ClientSession;
}) {
  const updatedOrder = await updateStatus({
    orderId,
    type,
    nextStatus,
    changeById,
    changedBy,
    session,
  });

  await handlePostStatusUpdate(orderId, updatedOrder, type, nextStatus);

  return updatedOrder;
}

export async function addOrderFeedback(
  orderId: string,
  data: AddOrderFeedbackDTO
) {
  /*
      - check dose order exist or not
      - check dose order delivered or not  if not then rating is not allowed to given
      - if exist check feedback for that rider exist for that orderId or not if not exit create and emit the event
      - if exist check feedback for that shop exist for that orderId or not if not exist create and emit the event
      - if exist check feedback for that shop exist for that orderId or not if not exist create and emit the event

     */

  const order = await findOrderByIdRepository(orderId);

  if (!order) {
    throw new AppError(
      httpStatusCode.NOT_FOUND,
      OrderMessage.ORDER_NOT_FOUND,
      false
    );
  }

  if (order.orderStatus !== OrderStatus.DELIVERED) {
    throw new AppError(
      httpStatusCode.CONFLICT,
      OrderMessage.ORDER_RATING_FAILED,
      false
    );
  }

  const feedback = await getFeedbackRepo(orderId);

  // Shop feedback
  if (!feedback.shopFeedback.length && data.shopFeedback?.rating) {
    await addShopFeedbackRepo({
      orderId: orderId,
      rating: data.shopFeedback.rating,
      review: data.shopFeedback.review,
      shopId: order.shopId,
      userId: order.userId,
    });
    // emit event
    await publishShopRatingFromOrderToCommunication({
      data: {
        orderId,
        shopId: order.shopId,
        rating: data.shopFeedback.rating,
        review: data.shopFeedback.review,
        userId: order.userId,
      },
    });
  }

  // Rider feedback
  if (
    !feedback.riderFeedback.length &&
    data.riderFeedback?.rating &&
    order.deliveryMetadata?.riderId
  ) {
    await addRiderFeedbackRepo({
      orderId,
      rating: data.riderFeedback.rating,
      review: data.riderFeedback.review,
      riderId: order.deliveryMetadata.riderId,
      userId: order.userId,
    });
    // emit event
    await publishRiderRatingFromOrderToCommunication({
      data: {
        orderId,
        rating: data.riderFeedback.rating,
        review: data.riderFeedback.review,
        riderId: order.deliveryMetadata.riderId,
        userId: order.userId,
      },
    });
  }

  // Product feedback
  if (data.productFeedback?.length) {
    const existingProductIds = new Set(
      feedback.productFeedback.map((p) => p.productId)
    );
    for (const product of data.productFeedback) {
      if (!existingProductIds.has(product.productId)) {
        await addProductFeedbackRepo({
          orderId: orderId,
          productId: product.productId,
          variantId: product.variantId,
          rating: product.rating,
          review: product.review,
          images: product.images,
          userId: order.userId,
        });
        // TODO : emit event but to product
      }
    }
  }
}

/**
 * Retrieves recent orders for a given user, excluding a specific order if provided,
 * and appends ETA, distance, and polyline data based on delivery route calculations.
 *
 * @async
 * @function getRecentOrdersBy
 * @param {string} userId - The ID of the user whose recent orders are to be fetched.
 * @param {string} [orderId] - Optional order ID to exclude from the results.
 * @returns {Promise<Array<Object>>} A promise that resolves to an array of orders with ETA and distance information.
 */
export async function getRecentOrders(userId: string, orderId?: string) {
  const filters: OrderFilters = {
    userId,
    isDeleted: false,
    orderStatus: OrderStatus.ORDER_PLACED,
  };
  if (orderId) {
    filters._id = new Types.ObjectId(orderId);
  }

  const projection: ProjectionType<HydratedOrderDataType> = {
    _id: 1,
    shopId: 1,
    shopMetadata: 1,
    totalAmount: 1,
    createdAt: 1,
    orderStatus: 1,
    storeStatus: 1,
    deliveryStatus: 1,
    paymentStatus: 1,
    addressMetadata: 1,
    deliveryMetadata: 1,
  };

  const recentOrders = await getRecentOrdersRepository(filters, projection);
  if (!recentOrders.length) return [];

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const routesResponse = await Promise.all(recentOrders.map(buildRouteFromOrder)) as any;

  const ordersWithEta = recentOrders.map((order, index) => {
    const routeInfo = routesResponse[index] || null;
    return {
      ...(order.toObject?.() ?? order),
      statuses: storeStatusMessage(order.orderStatus, order.storeStatus, order.deliveryStatus, order.paymentStatus),
      eta: routeInfo?.durationMinutes
        ? routeInfo?.durationMinutes + +(process.env.SHOP_PACKING_TIME || 0)
        : null,
      distanceKm: routeInfo?.distanceKm ?? 0,
      polyline: order.deliveryStatus === DeliveryStatus.DELIVERY_PENDING ? null : routeInfo?.polyline ?? null,
    };
  });

  return ordersWithEta;
}

/**
 * Builds a route payload from an order's metadata based on its delivery progress.
 *
 * @function buildRouteFromOrder
 * @param {HydratedOrderDataType} order - The order object containing location and status information.
 * @returns {RoutePayload|null} The route payload for delivery calculations, or null if required location data is missing.
 */
async function buildRouteFromOrder(  //NOTE - Need to move this to delivery service
  order: HydratedOrderDataType
) {
  const progress = order.deliveryStatus;
  // Shop location
  const shopLat = order.shopMetadata?.location?.coordinates?.[1];
  const shopLon = order.shopMetadata?.location?.coordinates?.[0];

  // Customer location
  const customerLat = order.addressMetadata?.location?.coordinates?.[1];
  const customerLon = order.addressMetadata?.location?.coordinates?.[0];

  if (
    shopLat == null ||
    shopLon == null ||
    customerLat == null ||
    customerLon == null
  ) {
    return null;
  }
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  let routeResponse: any;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  let routePayload: any;
  if (progress === DeliveryStatus.DELIVERY_PENDING) {
    // From shop --> customer
    const response = await redisRepositoryOperations.findEntityById(orderEtaRepository, order._id.toString()) as recordAnyType | null
    if (response && response.orderId) {
      return {
        durationMinutes: response?.shopToUserEta,
        distanceKm: response?.shopToUserDistance,
        polyline: response?.polyline
      }
    }
    routePayload = {
      origin: `${shopLat},${shopLon}`,
      destination: `${customerLat},${customerLon}`,
    };
    routeResponse = await deliveryClient.getRoutePaths({ routes: [routePayload] });
    const route = routeResponse.data.data[0];
    await redisRepositoryOperations.createEntity(orderEtaRepository, order._id.toString(), {
      orderId: order._id.toString(), polyline: route?.polyline, shopToUserEta: route?.durationMinutes ?? null,
      shopToUserDistance: route?.distanceKm ?? null, googleEta: route?.durationMinutes,
      userLocation: customerLon + ',' + customerLat,
      shopLocation: shopLon + ',' + shopLat
    }, 15 * 60)
    return route;
  } else if (progress === DeliveryStatus.DELIVERY_ASSIGNED || progress === DeliveryStatus.DELIVERY_ARRIVED_STORE) {
    const location = await deliveryClient.getRiderLatestLocation(order.deliveryMetadata?.riderId || '');
    const response = await redisRepositoryOperations.findEntityById(orderEtaRepository, order._id.toString()) as recordAnyType | null
    if (response && response.orderId && response.riderLocation === location[1] + ',' + location[0]) {
      return {
        durationMinutes: response?.googleEta + response?.shopToUserEta,
        distanceKm: response?.shopToUserDistance,
        polyline: response?.polyline
      }
    }
    routePayload = {
      origin: `${location[1]},${location[0]}`,
      destination: `${shopLat},${shopLon}`,
    };
    routeResponse = await deliveryClient.getRoutePaths({ routes: [routePayload] });
    const route = routeResponse.data.data[0];
    await redisRepositoryOperations.updateEntityById(orderEtaRepository, order._id.toString(), { polyline: route?.polyline, googleEta: route?.durationMinutes ?? null, riderLocation: location[1] + ',' + location[0] })
    return route;
  } else if (progress === DeliveryStatus.DELIVERY_PICKED || progress === DeliveryStatus.DELIVERY_ARRIVED_USER) {
    const location = await deliveryClient.getRiderLatestLocation(order.deliveryMetadata?.riderId || '');
    const response = await redisRepositoryOperations.findEntityById(orderEtaRepository, order._id.toString()) as recordAnyType | null
    if (response && response.orderId && response.riderLocation === location[1] + ',' + location[0]) {
      return {
        durationMinutes: response?.googleEta + response?.shopToUserEta,
        distanceKm: response?.shopToUserDistance,
        polyline: response?.polyline
      }
    }
    routePayload = {
      origin: `${location[1]},${location[0]}`,
      destination: `${customerLat},${customerLon}`,
    };
    routeResponse = await deliveryClient.getRoutePaths({ routes: [routePayload] });
    const route = routeResponse.data.data[0];
    await redisRepositoryOperations.updateEntityById(orderEtaRepository, order._id.toString(), { polyline: route?.polyline, googleEta: route?.durationMinutes ?? null, riderLocation: location[1] + ',' + location[0] })
    return route;
  } else if (progress === DeliveryStatus.DELIVERY_FAILED || progress === DeliveryStatus.DELIVERED) {
    return null;
  }
  return null
}

/**
 * Handles actions that should occur after a status update, specifically
 * publishing store location details when an order is accepted by the store.
 *
 * @async
 * @function handlePostStatusUpdate
 * @param {string} orderId - The ID of the order whose status was updated.
 * @param {orderDataType} order - The order data containing metadata and correlation details.
 * @param {TransitionType} type - The type of transition that occurred (e.g., STORE, DELIVERY).
 * @param {string} nextStatus - The next status the order has transitioned to.
 * @returns {Promise<void>} Resolves when the post-status update handling is complete.
 */
async function handlePostStatusUpdate(
  orderId: string,
  order: HydratedOrderDataType,
  type: TransitionType,
  nextStatus: string
) {
  const customerName = `${order.addressMetadata?.user?.firstName ?? ''} ${order.addressMetadata?.user?.lastName ?? ''}`.trim();
  const storeName = order.shopMetadata?.shopName ?? '';
  const deliveryPartnerName = order.deliveryMetadata?.name ?? ''
  if (type === TransitionTypeEnums.ORDER && nextStatus === OrderStatus.ORDER_PLACED) {
    await publishOrderConfirmToInventory({
      data: {
        orderId
      }
    })
    if (order.coupon) {
      await publishOrderCouponRecordRedemptionToUserShop({
        data: {
          userId: order.userId,
          orderId: order._id.toString(),
          shopId: order.shopId,
          coupon: {
            couponCode: order.coupon.couponCode,
            discountValue: order.coupon.discountValue ?? 0,
            source: order.coupon.source,
          },
        }
      })
    }

    await publishOrderConfirmedToCommunication({
      data: {
        orderId: orderId,
        userId: order.userId,
        storeId: order.shopId,
        itemCount: order.items.length || 0,
        customerName: customerName,
        storeName: storeName
      },
      corelationId: order.correlationId,
    })
  } else if (type === TransitionTypeEnums.STORE && nextStatus === StoreStatus.STORE_ACCEPTED) {
    const orderMetadata = {
      deliveryAddressMetadata: order.addressMetadata,
      shopMetadata: order.shopMetadata,
      shopId: order.shopId,
      totalAmount: order.totalAmount,
      totalItems: order.items.length,
      paymentStatus: order.paymentStatus,
    };
    await publishStoreAcceptedOrderDelivery({
      data: {
        orderId: orderId,
        orderMetadata: orderMetadata,
      },
      corelationId: order.correlationId,
    });
    await publishOrderAcceptedStoreToCommunication({
      data: {
        orderId: orderId,
        storeId: order.shopId,
        userId: order.userId,
        storeName: storeName,
        userName: customerName
      },
      corelationId: order.correlationId
    })
  } else if (type === TransitionTypeEnums.ORDER && nextStatus === OrderStatus.CANCELLED_BY_STORE) {

    if (order.paymentStatus === PaymentStatus.COMPLETED) {
      await decrementRedisUserOrderCount(order.userId)
    }

    await publishOrderUserCancelledToDelivery({  //Note - for now same event event is used as same actionn is required. Please create a new event if usecase changes
      data: {
        orderId: orderId,
        riderId: order.deliveryMetadata?.riderId ?? null,
      },
      corelationId: order.correlationId
    })

    await publishOrderStoreCancelledToCommunication({
      data: {
        orderId: orderId,
        shopId: order.shopId,
        userId: order.userId,
        shopName: storeName,
        userName: customerName
      },
      corelationId: order.correlationId
    })

  } else if (type === TransitionTypeEnums.ORDER && nextStatus === OrderStatus.CANCELLED_BY_USER) {

    if (order.paymentStatus === PaymentStatus.COMPLETED) {
      await decrementRedisUserOrderCount(order.userId)
    }
    await publishOrderUserCancelledToDelivery({
      data: {
        orderId: orderId,
        riderId: order.deliveryMetadata?.riderId ?? null,
      },
      corelationId: order.correlationId
    })
    await publishOrderUserCancelledToCommunication({
      data: {
        orderId: orderId,
        shopId: order.shopId,
        userName: customerName,
        riderId: order.deliveryMetadata?.riderId ?? null,
      },
      corelationId: order.correlationId
    })
  }
  else if (type === TransitionTypeEnums.ORDER && nextStatus === OrderStatus.DELIVERED) {
    await publishOrderDeliveredCommunication({
      data: {
        orderId: orderId,
        userId: order.userId,
        shopId: order.shopId,
        deliveryPartnerName: deliveryPartnerName,
        userName: customerName,
        riderId: order.deliveryMetadata?.riderId ?? null
      },
      corelationId: order.correlationId,
    });

    //event to delivery service
    await publishOrderDeliveredDelivery({
      data: {
        orderId: orderId,
        userId: order.userId,
        storeId: order.shopId,
      }, corelationId: order.correlationId,
    })

  } else if (type === TransitionTypeEnums.DELIVERY && nextStatus === DeliveryStatus.DELIVERY_ASSIGNED) {
    await publishOrderDeliveryAcceptedToCommunication({
      data: {
        orderId: orderId,
        shopId: order.shopId,
        userId: order.userId,
        riderId: order.deliveryMetadata?.riderId ?? null,
        deliveryPartnerName: deliveryPartnerName,
        shopName: storeName
      },
      corelationId: order.correlationId,
    })
  } else if (type === TransitionTypeEnums.STORE && nextStatus === StoreStatus.READY_FOR_PICKUP) {
    await publishOrderReadyForPickupToCommunication({
      data: {
        orderId: orderId,
        shopName: storeName,
        riderId: order.deliveryMetadata?.riderId ?? null,
        deliveryPartnerName: deliveryPartnerName,
      },
      corelationId: order.correlationId,
    })
  } else if (type === TransitionTypeEnums.DELIVERY && nextStatus === DeliveryStatus.DELIVERY_ARRIVED_STORE) {
    await publishOrderDeliveryArrivedStoreCommunication({
      data: {
        orderId: orderId,
        userId: order.userId,
        shopId: order.shopId,
        riderId: order.deliveryMetadata?.riderId ?? null,
        shopName: storeName,
        deliveryPartnerName: order.deliveryMetadata?.name ?? ''
      },
      corelationId: order.correlationId,
    })
  } else if (type === TransitionTypeEnums.DELIVERY && nextStatus === DeliveryStatus.DELIVERY_PICKED) {

    await publishOrderPickedCommunication({
      data: {
        orderId: orderId,
        userId: order.userId,
        shopId: order.shopId,
        riderId: order.deliveryMetadata?.riderId ?? null,
        userName: customerName,
        shopName: storeName,
        deliveryPartnerName: order.deliveryMetadata?.name ?? ''
      },
      corelationId: order.correlationId,
    })
  } else if (type === TransitionTypeEnums.DELIVERY && nextStatus === DeliveryStatus.DELIVERY_ARRIVED_USER) {
    await publishOrderDeliveryArrivedUserToCommunication({
      data: {
        orderId: orderId,
        userId: order.userId,
        riderId: order.deliveryMetadata?.riderId ?? null,
        userName: customerName,
        deliveryPartnerName: order.deliveryMetadata?.name ?? ''
      },
      corelationId: order.correlationId,
    })
  }
}

export async function createOTP(
  orderId: string,
  otp: string,
  application: OTP_FOR_APPLICATION
) {
  await createOtpAgainstOrder(orderId, otp, application);
}

export async function verifyOTP(
  orderId: string,
  application: OTP_FOR_APPLICATION
) {
  // const order = await findOrderByOrderIdAndRiderId(orderId);

  // if (!order) {
  //   throw new AppError(
  //     httpStatusCode.NOT_FOUND,
  //     OrderMessage.INVALID_ORDER_ID,
  //     false
  //   );
  // }

  // const otpEntry = await findOtpAgainstOrder(orderId, application);

  // if (!otpEntry) {
  //   throw new AppError(
  //     httpStatusCode.NOT_FOUND,
  //     OtpMessages.OTP_NOT_FOUND,
  //     false
  //   );
  // }

  // if (otpEntry.otp !== otp) {
  //   throw new AppError(httpStatusCode.CONFLICT, OtpMessages.OTP_INVALID, false);
  // }
  if (application === OTP_FOR_APPLICATION.SHOP) {
    await updateOrderStatus({
      orderId,
      type: TransitionTypeEnums.DELIVERY,
      nextStatus: DeliveryStatus.DELIVERY_PICKED,
      changedBy: "system",
    });
  } else if (application === OTP_FOR_APPLICATION.USER) {
    await updateOrderStatus({
      orderId,
      type: TransitionTypeEnums.DELIVERY,
      nextStatus: OrderStatus.DELIVERED,
      changedBy: "system",
    })
    await updateOrderStatus({
      orderId,
      type: TransitionTypeEnums.ORDER,
      nextStatus: OrderStatus.DELIVERED,
      changedBy: "system",
    });
  }
}

export async function updateOrderWithStatus(
  orderId: string,
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  updatePayload: Record<string, any>,
  transitionType: TransitionType,
  orderStatus: string,
  changedBy?: ChangedByType
): Promise<orderDataType> {
  const id =
    typeof orderId === "string" ? new Types.ObjectId(orderId) : orderId;

  const session = await mongoose.startSession();
  let updatedOrder = null;

  await session.withTransaction(async () => {
    const existingOrder = await findOrderByIdRepository(id);

    if (!existingOrder) {
      throw new AppError(httpStatusCode.NOT_FOUND, "Order not found");
    }
    updatedOrder = await updateOrderRepository(id, flattenPayload(updatePayload), session);
    await updateOrderStatus({
      orderId,
      type: transitionType,
      nextStatus: orderStatus,
      changedBy,
      session,
    });
  });
  await session.endSession();
  if (!updatedOrder) {
    throw new AppError(httpStatusCode.INTERNAL_SERVER_ERROR, `Order not found or not updated for orderId: ${orderId}`);
  }
  return updatedOrder;
}

export async function cancelOrderService(
  orderId: string,
  cancelledBy: ChangedByType,
  updatePayload?: {
    cancellationReason?: string
  }
) {
  let status: OrderStatus;

  if (cancelledBy === "user") {
    status = OrderStatus.CANCELLED_BY_USER;
  } else if (cancelledBy === "store") {
    status = OrderStatus.CANCELLED_BY_STORE;
  } else {
    status = OrderStatus.CANCELLED_BY_SYSTEM;
  }

  return await updateOrderWithStatus(
    orderId,
    updatePayload || {},
    TransitionTypeEnums.ORDER,
    status,
    cancelledBy
  );
}

export const addDelayService = async (
  orderId: string,
  extraTime: number,
  reason?: string
) => {

  const order = await findOrderByIdRepository(orderId);
  if (!order) {
    throw new AppError(httpStatusCode.NOT_FOUND, "Order not found");
  }


  const latestDelay = await getLatestOrderDelayByOrderIdRepository(orderId);


  const currentExpected =
    latestDelay?.expectedReadyAt || new Date();

  const newExpected = new Date(currentExpected.getTime() + extraTime * 60000);

  // Save delay record
  const delay = await createOrderDelayRepository({
    orderId,
    shopId: order.shopId,
    extraTime,
    reason,
    expectedReadyAt: newExpected,
    createdBy: { type: "shop", id: order.shopId.toString() },
  });

  return delay;
};



// eslint-disable-next-line @typescript-eslint/no-explicit-any
function flattenPayload(payload: Record<string, any>, parentKey = ""): Record<string, any> {
  return Object.entries(payload).reduce((acc, [key, value]) => {
    const newKey = parentKey ? `${parentKey}.${key}` : key;
    if (value && typeof value === "object" && !Array.isArray(value)) {
      Object.assign(acc, flattenPayload(value, newKey));
    } else {
      acc[newKey] = value;
    }
    return acc;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
  }, {} as Record<string, any>);
}


export const getUserOrderCountService = async (userId: string): Promise<number> => {

  const count = await getUserOrderCountRepository(userId);

  await upsertUserOrderCountCache(userId, count);

  return count;
};

export const updateOfflineOrderService = async (
  orderId: string | Types.ObjectId,
  updateData: Partial<OfflineOrderDocument>
): Promise<OfflineOrderDocument> => {
  if (!orderId) {
    throw new AppError(httpStatusCode.BAD_REQUEST, 'Order ID is required');
  }

  const updatedOrder = await updateOfflineOrderRepository(orderId, updateData);

  if (!updatedOrder) {
    throw new AppError(httpStatusCode.NOT_FOUND, 'Offline order not found');
  }

  return updatedOrder;
};
