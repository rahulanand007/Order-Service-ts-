import logger from "../../logger";
import { IHandelShopAcceptedOrder } from "../Interfaces/MessageType";
import { BrokerTopics } from "../Interfaces/topics";
import { publish } from "./publish";

export const publishStoreAcceptedOrderDelivery = async (
    orderDeliveryAcceptedPayload: IHandelShopAcceptedOrder
): Promise<void> => {
    await publish(BrokerTopics.ORDER_STORE_ACCEPTED_DELIVERY, {
        ...orderDeliveryAcceptedPayload,
        type: BrokerTopics.ORDER_STORE_ACCEPTED_DELIVERY,
    });
    logger.info("Store accepted order published to delivery")
};