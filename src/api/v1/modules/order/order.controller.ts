import { Request, Response } from "express";
import { httpStatusCode } from "../../../../constants/common.constants";
import { messageConstants } from "../../../../constants/order.constants";
import { OTP_FOR_APPLICATION } from "../../../../models/otp.model";
import { sendResponse } from "../../../../utils/sendResponse";
import {
  addDelayService,
  addOrderFeedback,
  cancelOrderService,
  deleteOrderByIdService,
  getAllOrdersByShopService,
  getAllOrdersByUserService,
  getAllOrdersService,
  getOrderByIdService,
  getRecentOrders,
  getUserOrderCountService,
  updateOrderService,
  updateOrderStatus,
  updateOrderWithStatus,
  verifyOTP,
} from "./order.service";
import { createOrderSaga } from "./saga/order.saga";
import { createOfflineOrderSaga } from "./saga/offlineOrder.saga";

export const createOrderController = async (
  req: Request,
  res: Response
): Promise<void> => {
  const order = await createOrderSaga(req.body);
  sendResponse(res, {
    success: true,
    statusCode: httpStatusCode.CREATED,
    message: messageConstants.ORDER_CREATED,
    data: order,
  });
};

export const createOfflineOrderController = async (
  req: Request,
  res: Response
): Promise<void> => {
  const order = await createOfflineOrderSaga(req.body);
  sendResponse(res, {
    success: true,
    statusCode: httpStatusCode.CREATED,
    message: messageConstants.ORDER_CREATED,
    data: order,
  });
};

export const updateOrderController = async (
  req: Request,
  res: Response
): Promise<void> => {
  const { orderId } = req.params;
  const updatePayload = req.body;

  const updatedOrder = await updateOrderService(orderId, updatePayload);

  sendResponse(res, {
    success: true,
    statusCode: httpStatusCode.OK,
    message: messageConstants.ORDER_UPDATED,
    data: updatedOrder,
  });
};

export const getUserOrdersController = async (
  req: Request,
  res: Response
): Promise<void> => {
  const { userId } = req.params;
  const result = await getAllOrdersByUserService(userId, req.query);

  sendResponse(res, {
    success: true,
    statusCode: httpStatusCode.OK,
    message: messageConstants.ORDERS_FETCHED,
    data: result,
  });
};

export const getShopOrdersController = async (req: Request, res: Response) => {
  const { shopId } = req.params;
  const result = await getAllOrdersByShopService(shopId, req.query);

  sendResponse(res, {
    success: true,
    statusCode: httpStatusCode.OK,
    message: messageConstants.ORDERS_FETCHED,
    data: result,
  });
};

export const getAllOrdersController = async (req: Request, res: Response) => {
  const result = await getAllOrdersService(req.query);

  sendResponse(res, {
    success: true,
    statusCode: httpStatusCode.OK,
    message: messageConstants.ORDERS_FETCHED,
    data: result,
  });
};

export const deleteOrderController = async (
  req: Request,
  res: Response
): Promise<void> => {
  const { orderId } = req.params;
  const deletedOrder = await deleteOrderByIdService(orderId);

  sendResponse(res, {
    success: true,
    statusCode: httpStatusCode.OK,
    message: messageConstants.ORDER_DELETED,
    data: deletedOrder,
  });
};

export const getOrderByIdController = async (
  req: Request,
  res: Response
): Promise<void> => {
  const { orderId } = req.params;

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const order = await getOrderByIdService(orderId) as any;

  sendResponse(res, {
    success: true,
    statusCode: httpStatusCode.OK,
    message: messageConstants.ORDER_FETCHED,
    data: order,
  });
};

export const updateOrderStatusController = async (
  req: Request,
  res: Response
) => {
  const { orderId } = req.params;
  const { type, status, changeById, changedBy = "system" } = req.body;
  await updateOrderStatus({
    orderId,
    type: type,
    nextStatus: status,
    changeById,
    changedBy,
  });
  sendResponse(res, {
    success: true,
    statusCode: httpStatusCode.OK,
    message: messageConstants.ORDER_STATUS_UPDATED,
  });
};

export const orderRatingController = async (req: Request, res: Response) => {
  const { orderId } = req.params;

  await addOrderFeedback(orderId, req.body);
  sendResponse(res, {
    success: true,
    statusCode: httpStatusCode.OK,
    message: messageConstants.ORDER_RATING_CREATED,
  });
};

/**
 * Controller to fetch recent orders for a given user.
 *
 * @async
 * @function getRecentOrdersController
 * @param {Request} req - Express request object.
 * @param {Response} res - Express response object.
 * @returns {Promise<void>} Sends a JSON response containing recent orders data.
 *
 * @description
 * Extracts `userId` and `orderId` from the query parameters,
 * retrieves the recent orders from the database using `getRecentOrdersByUserId`,
 * and sends the result in a standardized response format.
 */
export const getRecentOrdersController = async (req: Request, res: Response) => {
  const { userId, orderId } = req.query;
  const recentOrders = await getRecentOrders(userId as string, orderId as string)

  sendResponse(res, {
    success: true,
    statusCode: httpStatusCode.OK,
    message: messageConstants.ORDERS_FETCHED,
    data: recentOrders,
  });
}

export const verifyOrderWithOtpController = async (req: Request, res: Response) => {
  const { orderId, application } = req.body;

  await verifyOTP( orderId, application);

  sendResponse(res, {
    success: true,
    statusCode: httpStatusCode.OK,
    message: application == OTP_FOR_APPLICATION.SHOP ? messageConstants.ORDER_PICKED : messageConstants.ORDER_DELIVERED,
  });
}

export const updateOrderWithStatusController = async (req: Request, res: Response) => {
  const {orderId,updatePayload, transitionType,orderStatus,changedBy} = req.body;

  const updatedOrder = await updateOrderWithStatus(orderId,updatePayload,transitionType,orderStatus,changedBy);

  sendResponse(res,{
    success: true,
    statusCode: httpStatusCode.OK,
    message: messageConstants.ORDER_UPDATED,
    data:updatedOrder
  })
}

export const cancelOrderController = async (req: Request, res: Response) => {
  const { orderId, cancelledBy, updatePayload } = req.body;

  await cancelOrderService(orderId, cancelledBy, updatePayload);

  sendResponse(res, {
    success: true,
    statusCode: httpStatusCode.OK,
    message: messageConstants.ORDER_CANCELLED,
  });
};


export const addDelayController = async (req: Request, res: Response) => {
  const { orderId } = req.params;
  const { extraTime, reason } = req.body;

  const delay = await addDelayService(orderId, extraTime, reason);

  sendResponse(res, {
    success: true,
    statusCode: httpStatusCode.OK,
    message: messageConstants.ORDER_DELAY_ADDED,
    data: delay,
  });
};

export const getUserOrderCountController = async (req: Request, res: Response): Promise<void> => {
  const { userId } = req.params;

  const count = await getUserOrderCountService(userId);

  sendResponse(res, {
    success: true,
    statusCode: httpStatusCode.OK,
    message: messageConstants.ORDER_COUNT_FETCHED,
    data: { userId, count },
  });
};
