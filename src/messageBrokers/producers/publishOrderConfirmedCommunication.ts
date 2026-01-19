import { IHandelOrderConfirmed } from "../Interfaces/MessageType";
import { BrokerTopics } from "../Interfaces/topics";
import { publish } from "./publish";

export const publishOrderConfirmedToCommunication = async (
    orderConfirmedPayload: IHandelOrderConfirmed
): Promise<void> => {
    await publish(BrokerTopics.ORDER_CONFIRMED, {
        ...orderConfirmedPayload,
        type: BrokerTopics.ORDER_CONFIRMED,
    });
};
