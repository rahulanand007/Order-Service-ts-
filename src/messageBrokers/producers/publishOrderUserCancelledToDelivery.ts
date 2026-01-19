import { IHandelOrderStoreCancelledDelivery } from "../Interfaces/MessageType";
import { BrokerTopics } from "../Interfaces/topics";
import { publish } from "./publish";

export const publishOrderUserCancelledToDelivery = async (
    orderStoreCancelledPayload: IHandelOrderStoreCancelledDelivery
): Promise<void> => {
    await publish(BrokerTopics.ORDER_USER_CANCELLED_DELIVERY, {
        ...orderStoreCancelledPayload,
        type: BrokerTopics.ORDER_USER_CANCELLED_DELIVERY,
    });
};