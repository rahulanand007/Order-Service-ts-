import { IHandelOrderUserCancelledCommunication } from "../Interfaces/MessageType";
import { BrokerTopics } from "../Interfaces/topics";
import { publish } from "./publish";

export const publishOrderUserCancelledToCommunication = async (
    orderUserCancelledPayload: IHandelOrderUserCancelledCommunication
): Promise<void> => {
    await publish(BrokerTopics.ORDER_USER_CANCELLED_COMMUNICATION, {
        ...orderUserCancelledPayload,
        type: BrokerTopics.ORDER_USER_CANCELLED_COMMUNICATION,
    });
};