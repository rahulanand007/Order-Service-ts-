import { IHandleorderCouponRecordRedemption } from "../Interfaces/MessageType";
import { BrokerTopics } from "../Interfaces/topics";
import { publish } from "./publish";

export const publishOrderCouponRecordRedemptionToUserShop = async (
    orderCouponRecordRedemptionPayload: IHandleorderCouponRecordRedemption,
): Promise<void> => {
    await publish(BrokerTopics.ORDER_COUPON_RECORD_REDEMPTION_USER, {
        ...orderCouponRecordRedemptionPayload,
        type: BrokerTopics.ORDER_COUPON_RECORD_REDEMPTION_USER,
    });
};
