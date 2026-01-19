import {
  IHandleShopRating,
} from "../Interfaces/MessageType";
import { BrokerTopics } from "../Interfaces/topics";
import { publish } from "./publish";

export const publishShopRatingFromOrderToCommunication = async (
  shopRatingPayload: IHandleShopRating
): Promise<void> => {
  await publish(BrokerTopics.SHOP_RATING, {
    ...shopRatingPayload,
    type: BrokerTopics.SHOP_RATING,
  });
};
