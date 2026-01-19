import { OrderCreatedEventPayload } from "../../api/v1/modules/order/order.types";
import { BrokerTopics, OrderEventDetails } from "../Interfaces/topics";
import { publish } from "./publish";

export const publishOrderCreatedToPayment = async ({
    data,
    corelationId,
}: {
    data: OrderCreatedEventPayload;
    corelationId?: string;
}): Promise<void> => {
    await publish(BrokerTopics.ORDER_CREATED, {
        data,
        type: OrderEventDetails.ORDER_CREATED,
        corelationId,
    });
};
