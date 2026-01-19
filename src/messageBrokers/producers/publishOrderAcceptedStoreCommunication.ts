//publishOrderAcceptedStoreCommunication.ts

import { IHandelOrderAcceptedStore } from "../Interfaces/MessageType";
import { BrokerTopics } from "../Interfaces/topics";
import { publish } from "./publish";

export const publishOrderAcceptedStoreToCommunication = async (
    orderDeliveryAcceptedPayload: IHandelOrderAcceptedStore
): Promise<void> => {
    await publish(BrokerTopics.ORDER_STORE_ACCEPTED, {
        ...orderDeliveryAcceptedPayload,
        type: BrokerTopics.ORDER_STORE_ACCEPTED,
    });
};
