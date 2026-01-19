import { IHandelOrderDeliveredToDelivery } from "../Interfaces/MessageType";
import { BrokerTopics } from "../Interfaces/topics";
import { publish } from "./publish";

export const publishOrderDeliveredDelivery = async (
    orderDeliveredPayload: IHandelOrderDeliveredToDelivery
): Promise<void> => {
    await publish(BrokerTopics.ORDER_DELIVERED_DELIVERY, {
        ...orderDeliveredPayload,
        type: BrokerTopics.ORDER_DELIVERED_DELIVERY,
    });
};
