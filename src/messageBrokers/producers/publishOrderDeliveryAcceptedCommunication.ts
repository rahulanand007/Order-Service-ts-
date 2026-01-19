import { IHandelDeliveryAccepted } from "../Interfaces/MessageType";
import { BrokerTopics } from "../Interfaces/topics";
import { publish } from "./publish";

export const publishOrderDeliveryAcceptedToCommunication = async (
    orderDeliveryAcceptedPayload: IHandelDeliveryAccepted
): Promise<void> => {
    await publish(BrokerTopics.ORDER_DELIVERY_ASSIGNED_COMMUNICATION, {
        ...orderDeliveryAcceptedPayload,
        type: BrokerTopics.ORDER_DELIVERY_ASSIGNED_COMMUNICATION,
    });
};
