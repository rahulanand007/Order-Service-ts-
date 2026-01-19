import { IUserFirstOrder } from "../Interfaces/MessageType";
import { BrokerTopics } from "../Interfaces/topics";
import { publish } from "./publish";

export const publishUserFirstOrderToUserShop = async (
    userFirstOrderPayload: IUserFirstOrder,
): Promise<void> => {
    await publish(BrokerTopics.ORDER_USER_FIRST_ORDER_USER, {
        ...userFirstOrderPayload,
        type: BrokerTopics.ORDER_USER_FIRST_ORDER_USER,
    });
};
