import mongoose, { Schema, InferSchemaType, HydratedDocument } from "mongoose";

const orderDelaySchema = new Schema(
    {
        orderId: {
            type: Schema.Types.ObjectId,
            ref: "Order",
            required: true,
            index: true,
        },
        shopId: {
            type: Schema.Types.ObjectId,
            required: true,
            index: true,
        },
        extraTime: {
            type: Number, // in minutes
            required: true,
        },
        delayStartAt: {
            type: Date,
            default: Date.now, // when shop reported the delay
        },
        expectedReadyAt: {
            type: Date,
            required: true,
        },
        reason: {
            type: String,
            default: null,
        },
        createdBy: {
            type: {
                type: String,
                enum: ["shop", "system", "admin"],
                default: "shop",
            },
            id: { type: String }, // who triggered the delay
        },
    },
    { timestamps: true }
);

orderDelaySchema.index({ shopId: 1, createdAt: -1 });

export type orderDelayType = InferSchemaType<typeof orderDelaySchema>;
export type HydratedOrderDelayType = HydratedDocument<orderDelayType>;

const OrderDelay = mongoose.model("OrderDelay", orderDelaySchema);
export default OrderDelay;
