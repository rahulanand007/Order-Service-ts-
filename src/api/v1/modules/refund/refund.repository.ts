import mongoose from 'mongoose';
import Refund, { RefundStatusEnum } from '../../../../models/refund.model';

export const refundRepository = {
    async createRefund(orderId: string, amount: number, reason?: string, session?: mongoose.ClientSession) {
        return await Refund.create(
            [
                {
                    orderId,
                    amount,
                    reason,
                    status: RefundStatusEnum.REFUND_INITIATED,
                },
            ],
            { session }
        ).then((res) => res[0]);
    },

    async updateRefundIds(refundId: string, paymentRefundId: string, localRefundDoc: any, session?: mongoose.ClientSession) {
        localRefundDoc.refundId = refundId;
        localRefundDoc.paymentRefundId = paymentRefundId;
        await localRefundDoc.save({ session });
        return localRefundDoc;
    },

    async updateStatus(refundDocId: string, status: RefundStatusEnum, session?: mongoose.ClientSession) {
        return await Refund.findByIdAndUpdate(refundDocId, { status }, { new: true, session });
    },

    async findByOrderId(orderId: string) {
        return await Refund.findOne({ orderId });
    },
};

