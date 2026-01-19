import mongoose, { Schema, InferSchemaType, HydratedDocument } from 'mongoose';
import { ChangeByType, RefundTypeEnum } from '../api/v1/modules/order/order.enums';

export enum RefundStatusEnum {
    REFUND_INITIATED = "REFUND_INITIATED",
    REFUND_COMPLETED = "REFUND_COMPLETED",
    REFUND_FAILED = "REFUND_FAILED",
    REFUND_CANCELLED = "REFUND_CANCELLED"
}

const refundSchema = new Schema(
    {
        refundId: { type: String, unique: true, index: true },
        orderId: { type: String, required: true, index: true },
        paymentRefundId: { type: String }, //paymentId or provider refrenceId


        // Refund details
        amount: { type: Number, required: true },
        reason: { type: String },
        initiatedBy: {
            type: String,
            enum: Object.values(ChangeByType),
            default: ChangeByType.SYSTEM,
        },
        refundType: {
            type: String,
            enum: Object.values(RefundTypeEnum),
            default: RefundTypeEnum.FULL,
        },

        // Current status
        status: {
            type: String,
            enum: Object.values(RefundStatusEnum),
            default: RefundStatusEnum.REFUND_INITIATED,
            required: true,
        },

        // Timeline
        initiatedAt: { type: Date, default: Date.now },
        completedAt: { type: Date },
        failedAt: { type: Date },

        // Admin / System remarks
        notes: { type: String },
    },
    { timestamps: true }
);

refundSchema.index({ orderId: 1, userId: 1 });
refundSchema.index({ paymentRefundId: 1 });

export type RefundType = InferSchemaType<typeof refundSchema>;
export type HydratedRefundType = HydratedDocument<RefundType>;

export default mongoose.model('Refund', refundSchema);
