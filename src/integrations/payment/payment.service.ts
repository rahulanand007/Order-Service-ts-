import { refundMessages } from "../../api/v1/modules/refund/refund.constant";
import { httpStatusCode } from "../../constants/common.constants";
import { AppError } from "../../error/AppError";
import { PaymentServiceApi } from "./payment.client";

export const initiatePaymentRefund = async ({
    paymentId,
    orderId,
    amount,
    reason,
}: {
    paymentId: string;
    orderId: string;
    amount: number;
    reason?: string;
}) => {
    const response = await PaymentServiceApi.initiateRefund(paymentId,orderId, amount, reason);

    if (response.status !== httpStatusCode.CREATED || !response.data?.success) {
        throw new AppError(
            httpStatusCode.BAD_REQUEST,
            response.data?.message || refundMessages.REFUND_INITIATION_FAILED
        );
    }

    return response.data;
};
