import mongoose, { HydratedDocument, InferSchemaType, Schema } from 'mongoose';
import { OrderOverAllStatus, PaymentStatus } from '../api/v1/modules/order/order.enums';
import { orderItemSchema } from './order.model';

export enum PaymentMode {
    CASH = 'CASH',
    UPI = 'UPI',
    CARD = 'CARD'
}

const OfflineOrderSchema = new Schema(
    {
        correlationId: { type: String, index: true, required: true, unique: true },
        snowflakeId: { type: Number, required: true, unique: true, index: true },
        // Public human-readable ID
        horderId: { type: String, required: true, unique: true, index: true },

        userId: { type: Schema.Types.ObjectId, required: false },
        shopId: { type: Schema.Types.ObjectId, required: true },
        cartId: { type: Schema.Types.ObjectId, required: false },

        items: [orderItemSchema],
        totalItems: { type: Number, required: true },
        totalPrice: { type: Number, required: true },
        discountAmount: { type: Number, default: 0 },
        totalAmount: { type: Number, required: true },
        couponCode: { type: String, trim: true },

        paymentMode: {
            type: String,
            enum: Object.values(PaymentMode),
            default: PaymentMode.CASH,
        },
        paymentStatus: {
            type: String,
            enum: [PaymentStatus.PENDING, PaymentStatus.COMPLETED],
            default: PaymentStatus.COMPLETED,
        },

        posMetadata: {
            cashierId: String,
            terminalId: String,
            walkInCustomerName: String,
            invoiceNumber: String,
            remarks: String,
        },

        orderStatus: {
            type: String,
            enum: [OrderOverAllStatus.ORDER_PLACED, OrderOverAllStatus.CANCELLED, OrderOverAllStatus.DELIVERED],
            default: OrderOverAllStatus.ORDER_PLACED,
        },
    },
    {
        timestamps: true,
        versionKey: false,
    }
);

OfflineOrderSchema.index({ shopId: 1, createdAt: -1 });
OfflineOrderSchema.index({ orderStatus: 1 });

export type OfflineOrderType = InferSchemaType<typeof OfflineOrderSchema>;
export type OfflineOrderDocument = HydratedDocument<OfflineOrderType>;

export const OfflineOrder = mongoose.model(
    'OfflineOrder',
    OfflineOrderSchema
);
