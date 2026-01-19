// src/brokerHandlers/index.ts
import type { MessageHandlerRegistry } from "../Interfaces/MessageBroker";
import { BrokerTopics } from "../Interfaces/topics";
import { handelDeliveryRiderAssigned } from "./handleDeliveryRiderAssigned";
import { handelPaymentStatusFailed, handelPaymentStatusSuccess } from "./handlePaymentStatus";

export const brokerHandlers: MessageHandlerRegistry = {
    [BrokerTopics.PAYMENT_SUCCESS]: [handelPaymentStatusSuccess],
    [BrokerTopics.PAYMENT_FAILED]: [handelPaymentStatusFailed],
    [BrokerTopics.ORDER_DELIVERY_ASSIGNED]: [handelDeliveryRiderAssigned],
};
