import { IOrderPickedToInventory } from "../Interfaces/MessageType";
import { BrokerTopics } from "../Interfaces/topics";
import { publish } from "./publish";

export const publishOrderConfirmToInventory = async (
    orderDeliveryPickedPayload: IOrderPickedToInventory): Promise<void> => {
    await publish(BrokerTopics.ORDER_CONFIRMED_TO_INVENTORY, {
        ...orderDeliveryPickedPayload,
        type: BrokerTopics.ORDER_CONFIRMED_TO_INVENTORY,
    });
};
