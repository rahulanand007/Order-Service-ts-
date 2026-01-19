import { Request, Response } from "express";
import { httpStatusCode } from "../../../../constants/common.constants";
import { messageConstants } from "../../../../constants/order.constants";
import { sendResponse } from "../../../../utils/sendResponse";
import { OfflineOrderService } from "./offline.order.service";
import { createOfflineOrderSaga } from "../order/saga/offlineOrder.saga";

export const getAllOfflineOrdersController = async (req: Request, res: Response) => {
    const result = await OfflineOrderService.getAllOfflineOrders(req.query);

    sendResponse(res, {
        success: true,
        statusCode: httpStatusCode.OK,
        message: messageConstants.ORDERS_FETCHED,
        data: result,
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
