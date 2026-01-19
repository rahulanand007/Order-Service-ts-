import { IHandelDeliveryArrivedStore } from "../Interfaces/MessageType";
import { BrokerTopics } from "../Interfaces/topics";
import { publish } from "./publish";

export const publishOrderDeliveryArrivedStoreCommunication = async (
    orderReadyForPickupPayload: IHandelDeliveryArrivedStore
): Promise<void> => {
    await publish(BrokerTopics.ORDER_DELIVERY_ARRIVED_STORE, {
        ...orderReadyForPickupPayload,
        type: BrokerTopics.ORDER_DELIVERY_ARRIVED_STORE,
    });
};
