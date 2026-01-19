import { IHandelOrderDelivered } from "../Interfaces/MessageType";
import { BrokerTopics } from "../Interfaces/topics";
import { publish } from "./publish";

export const publishOrderDeliveredCommunication = async (
    orderDeliveryAcceptedPayload: IHandelOrderDelivered
): Promise<void> => {
    await publish(BrokerTopics.ORDER_DELIVERED, {
        ...orderDeliveryAcceptedPayload,
        type: BrokerTopics.ORDER_DELIVERED,
    });
};
