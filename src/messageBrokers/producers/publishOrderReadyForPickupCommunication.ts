import { IHandelOrderReadyForPickup } from "../Interfaces/MessageType";
import { BrokerTopics } from "../Interfaces/topics";
import { publish } from "./publish";

export const publishOrderReadyForPickupToCommunication = async (
    orderReadyForPickupPayload: IHandelOrderReadyForPickup
): Promise<void> => {
    await publish(BrokerTopics.ORDER_READY_FOR_PICKUP, {
        ...orderReadyForPickupPayload,
        type: BrokerTopics.ORDER_READY_FOR_PICKUP,
    });
};
