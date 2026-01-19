
import mongoose from "mongoose";
import { httpStatusCode } from "../../../../constants/common.constants";
import { AppError } from "../../../../error/AppError";
import { initiatePaymentRefund } from "../../../../integrations/payment/payment.service";
import { OrderMessage } from "../order/order.constants";
import { findOrderByIdRepository } from "../order/order.repository";
import { refundRepository } from "./refund.repository";

const refundService = {
    initiateRefund: async (orderId: string, reason?: string) => {
        const session = await mongoose.startSession();
        session.startTransaction();

        try {
            const order = await findOrderByIdRepository(orderId);
            if (!order) {
                throw new AppError(httpStatusCode.NOT_FOUND, OrderMessage.ORDER_NOT_FOUND);
            }

            if (!order.paymentId) {
                throw new AppError(httpStatusCode.BAD_REQUEST, "Payment details missing");
            }

            const paymentId = order.paymentId;
            const amount = order.totalAmount;

            // Create refund record
            const refundDoc = await refundRepository.createRefund(orderId, amount, reason, session);

            // Call external Payment Service API
            let paymentRefund;
            try {
                paymentRefund = await initiatePaymentRefund({
                    paymentId,
                    orderId,
                    amount,
                    reason,
                });
            } catch (err) {
                // Abort if API failed
                await session.abortTransaction();
                session.endSession();
                const errorMessage =
                    err instanceof Error ? err.message : typeof err === "string" ? err : "Unknown refund API error";
                throw new AppError(httpStatusCode.BAD_REQUEST, `Refund API failed: ${errorMessage}`);
            }

            // Update local refund record with payment IDs
            const updatedRefund = await refundRepository.updateRefundIds(
                paymentRefund.refundId,
                paymentRefund.paymentRefundId,
                refundDoc,
                session
            );

            await session.commitTransaction();
            session.endSession();

            return updatedRefund;
        } catch (error) {
            await session.abortTransaction();
            session.endSession();
            throw error;
        }
    },
};

export default refundService;
