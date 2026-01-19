import { IHandelOrderStoreCancelledCommunication } from "../Interfaces/MessageType";
import { BrokerTopics } from "../Interfaces/topics";
import { publish } from "./publish";

export const publishOrderStoreCancelledToCommunication = async (
    orderStoreCancelledPayload: IHandelOrderStoreCancelledCommunication
): Promise<void> => {
    await publish(BrokerTopics.ORDER_STORE_CANCELLED_COMMUNICATION, {
        ...orderStoreCancelledPayload,
        type: BrokerTopics.ORDER_STORE_CANCELLED_COMMUNICATION,
    });
};