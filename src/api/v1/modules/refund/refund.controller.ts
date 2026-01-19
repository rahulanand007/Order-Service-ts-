import { Request, Response } from "express";
import { httpStatusCode } from "../../../../constants/common.constants";
import { sendResponse } from "../../../../utils/sendResponse";
import refundService from "./refund.service";
import { refundMessages } from "./refund.constant";

export const initiateRefund = async (req: Request, res: Response) => {
    const { orderId, reason } = req.body;
    const result = await refundService.initiateRefund(orderId, reason);

    sendResponse(res, {
        success: true,
        statusCode: httpStatusCode.CREATED,
        message: refundMessages.REFUND_INITIATED,
        data: result,
    });
};
