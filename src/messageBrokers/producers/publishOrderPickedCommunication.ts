import { IHandelOrderDeliveryPicked } from "../Interfaces/MessageType";
import { BrokerTopics } from "../Interfaces/topics";
import { publish } from "./publish";

export const publishOrderPickedCommunication = async (
    orderDeliveryPickedPayload: IHandelOrderDeliveryPicked
): Promise<void> => {
    await publish(BrokerTopics.ORDER_DELIVERY_PICKED, {
        ...orderDeliveryPickedPayload,
        type: BrokerTopics.ORDER_DELIVERY_PICKED,
    });
};
