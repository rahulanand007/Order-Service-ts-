import { IHandelDeliveryArrivedUser } from "../Interfaces/MessageType";
import { BrokerTopics } from "../Interfaces/topics";
import { publish } from "./publish";

export const publishOrderDeliveryArrivedUserToCommunication = async (
    orderReadyForPickupPayload: IHandelDeliveryArrivedUser
): Promise<void> => {
    await publish(BrokerTopics.ORDER_DELIVERY_ARRIVED_USER, {
        ...orderReadyForPickupPayload,
        type: BrokerTopics.ORDER_DELIVERY_ARRIVED_USER,
    });
};
