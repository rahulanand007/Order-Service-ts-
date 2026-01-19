import { IHandleRiderRating } from "../Interfaces/MessageType";
import { BrokerTopics } from "../Interfaces/topics";
import { publish } from "./publish";

export const publishRiderRatingFromOrderToCommunication = async (
  riderRatingPayload: IHandleRiderRating
): Promise<void> => {
  await publish(BrokerTopics.DELIVERY_AGENT_RATING, {
    ...riderRatingPayload,
    type: BrokerTopics.DELIVERY_AGENT_RATING,
  });
};
