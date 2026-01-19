import { DeliveryStatus, OrderOverAllStatus, OrderStatus, PaymentStatus, StoreStatus } from "../order.enums";
import { shopOrderFilters } from "../order.types";

export const VALID_ORDER_FLOW: Record<OrderStatus, OrderStatus[] | string[]> = {
    PENDING: [
        OrderStatus.ORDER_PLACED,
        OrderStatus.FAILED,
        OrderStatus.CANCELLED_BY_USER,
        OrderStatus.CANCELLED_BY_SYSTEM,
    ],
    ORDER_PLACED: [
        OrderStatus.DELIVERED,
        OrderStatus.CANCELLED_BY_USER,
        OrderStatus.CANCELLED_BY_STORE,
        OrderStatus.CANCELLED_BY_SYSTEM,
    ],
    DELIVERED: [OrderStatus.RETURN_REQUESTED],
    RETURN_REQUESTED: [OrderStatus.RETURN_COMPLETED],
    CANCELLED_BY_USER: [],
    CANCELLED_BY_STORE: [],
    CANCELLED_BY_SYSTEM: [],
    CANCELLED_AFTER_PICKUP: [PaymentStatus.REFUND_INITIATED],
    EXPIRED: [],
    [OrderStatus.RETURN_COMPLETED]: [],
    FAILED: [],
};

export const VALID_STORE_FLOW: Record<StoreStatus, StoreStatus[]> = {
    STORE_ASSIGNED: [StoreStatus.STORE_ACCEPTED],
    // STORE_ACCEPTED: [StoreStatus.PREPARING_ORDER],
    STORE_ACCEPTED: [StoreStatus.READY_FOR_PICKUP],
    READY_FOR_PICKUP: [],
};

export const VALID_DELIVERY_FLOW: Record<DeliveryStatus, DeliveryStatus[] | string[]> = {
    DELIVERY_PENDING: [DeliveryStatus.DELIVERY_ASSIGNED],
    DELIVERY_ASSIGNED: [DeliveryStatus.DELIVERY_ARRIVED_STORE],
    DELIVERY_ARRIVED_STORE: [DeliveryStatus.DELIVERY_PICKED],
    DELIVERY_PICKED: [DeliveryStatus.DELIVERY_ARRIVED_USER], //can br removed
    DELIVERY_ARRIVED_USER: [OrderStatus.DELIVERED, DeliveryStatus.DELIVERY_FAILED, DeliveryStatus.DELIVERED],
    DELIVERY_FAILED: [OrderStatus.RETURN_REQUESTED],
    [DeliveryStatus.DELIVERED]: []
};

export const PAYMENT_STATUS_TRANSITIONS: Record<PaymentStatus, PaymentStatus[]> = {
    [PaymentStatus.PENDING]: [PaymentStatus.COMPLETED, PaymentStatus.FAILED, PaymentStatus.EXPIRED],
    [PaymentStatus.COMPLETED]: [PaymentStatus.REFUND_INITIATED],
    [PaymentStatus.REFUND_INITIATED]: [PaymentStatus.REFUND_COMPLETED],
    [PaymentStatus.REFUND_COMPLETED]: [],
    [PaymentStatus.FAILED]: [],
    [PaymentStatus.EXPIRED]: [],
    [PaymentStatus.NOT_REQUIRED]: [PaymentStatus.PENDING_AT_DOOR, PaymentStatus.COMPLETED],
    [PaymentStatus.PENDING_AT_DOOR]: [PaymentStatus.COMPLETED],
};

export function getOrderProgressView(
    orderStatus: OrderStatus,
    storeStatus?: StoreStatus | null | undefined,
    deliveryStatus?: DeliveryStatus,
    paymentStatus?: PaymentStatus
): {
    overallStatus: string;
    progress: number;
    message: string;
} {
    // Cancelled or refunded
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const finalStates: any = {
        [OrderStatus.CANCELLED_BY_USER]: "Order cancelled by you",
        [OrderStatus.CANCELLED_BY_STORE]: "Order cancelled by store",
        [OrderStatus.CANCELLED_BY_SYSTEM]: "Order cancelled by system",
        [OrderStatus.CANCELLED_AFTER_PICKUP]: "Order cancelled after pickup, refund will be processed",
        [PaymentStatus.REFUND_COMPLETED]: "Refund has been completed 💸",
        [OrderStatus.EXPIRED]: "Order expired due to inactivity",
        [OrderStatus.DELIVERED]: "Order delivered successfully 🎉",
        [OrderStatus.RETURN_REQUESTED]: "Return request has been raised",
        [OrderStatus.RETURN_COMPLETED]: "Return has been completed",
        [OrderStatus.FAILED]: "Order failed due to payment timeout or system issue",
        [PaymentStatus.REFUND_INITIATED]: "Waiting for refund to be processed",
    };

    if (finalStates[orderStatus]) {
        return {
            overallStatus: orderStatus,
            progress: 100,
            message: finalStates[orderStatus],
        };
    }

    // Payment

    if (orderStatus === OrderStatus.PENDING || paymentStatus === PaymentStatus.PENDING) {
        return {
            overallStatus: "PAYMENT_PENDING",
            progress: 0,
            message: "Awaiting payment",
        };
    }

    if (paymentStatus === PaymentStatus.FAILED) {
        return {
            overallStatus: "PAYMENT_FAILED",
            progress: 0,
            message: "Payment failed, Please try again",
        };
    }

    if (orderStatus === OrderStatus.FAILED) {
        return {
            overallStatus: "FAILED",
            progress: 0,
            message: "Order failed due to payment timeout or system issue",
        };
    }

    if (storeStatus === StoreStatus.STORE_ACCEPTED) {
        return {
            overallStatus: "STORE_ACCEPTED",
            progress: 20,
            message: "Store has accepted your order",
        };
    }
    // Order placed/confirmed

    // if (orderStatus === OrderStatus.ORDER_CONFIRMED && !storeStatus && !deliveryStatus) {
    //     return {
    //         overallStatus: "ORDER_CONFIRMED",
    //         progress: 15,
    //         message: "Your order has been confirmed",
    //     };
    // }

    // if (storeStatus === StoreStatus.PREPARING_ORDER) {
    //     return {
    //         overallStatus: "PREPARING_ORDER",
    //         progress: 30,
    //         message: "Store is preparing your order ",
    //     };
    // }

    // if (storeStatus === StoreStatus.READY_FOR_PICKUP && deliveryStatus === DeliveryStatus.DELIVERY_ASSIGNED) {
    if (storeStatus === StoreStatus.READY_FOR_PICKUP) {
        return {
            overallStatus: "READY_FOR_PICKUP",
            progress: 40,
            message: "Order is ready, waiting for rider",
        };
    } // Delivery process

    if (deliveryStatus === DeliveryStatus.DELIVERY_ARRIVED_STORE) {
        return {
            overallStatus: "DELIVERY_ARRIVED_STORE",
            progress: 50,
            message: "Rider has arrived at store to pick up your order",
        };
    }

    if (deliveryStatus === DeliveryStatus.DELIVERY_PICKED) {
        return {
            overallStatus: "DELIVERY_PICKED",
            progress: 60,
            message: "Order picked up by rider",
        };
    }

    // if (deliveryStatus === DeliveryStatus.IN_TRANSIT) {
    //     return {
    //         overallStatus: "IN_TRANSIT",
    //         progress: 70,
    //         message: "Rider is on the way to deliver your order 🚴",
    //     };
    // }

    if (deliveryStatus === DeliveryStatus.DELIVERY_ARRIVED_USER) {
        return {
            overallStatus: "DELIVERY_ARRIVED_USER",
            progress: 80,
            message: "Rider has arrived. Please collect your order ",
        };
    }

    if (deliveryStatus === DeliveryStatus.DELIVERY_FAILED) {
        return {
            overallStatus: "DELIVERY_FAILED",
            progress: 100,
            message: "Delivery failed, refund will be processed",
        };
    }
    if (orderStatus === OrderStatus.ORDER_PLACED) {
        return {
            overallStatus: "ORDER_PLACED",
            progress: 10,
            message: "Order placed successfully 📦",
        };
    }
    return {
        overallStatus: orderStatus,
        progress: 10,
        message: "Order in progress...",
    };
}

type StatusFlowMap = Record<string, (string | OrderStatus | DeliveryStatus | StoreStatus | PaymentStatus)[]>;

export function canTransit<T extends string>(current: T, next: T, flowMap: StatusFlowMap): boolean {
    const allowedTransitions = flowMap[current] || [];
    return allowedTransitions.includes(next);
}

export type TransitionType = "ORDER" | "STORE" | "DELIVERY" | "PAYMENT";
interface TransitionCheckInput {
    type: TransitionType;
    from: string;
    to: string;
    context: InterStateContext;
}

interface InterStateContext {
    orderStatus: OrderStatus;
    storeStatus: StoreStatus;
    deliveryStatus: DeliveryStatus;
    paymentStatus: PaymentStatus;
}

export function canTransitWithDependencies(input: TransitionCheckInput): boolean {
    const { type, from, to, context } = input;

    let isValid = false;

    switch (type) {
        case "ORDER":
            isValid = canTransit(from, to, VALID_ORDER_FLOW);
            break;
        case "STORE":
            isValid = canTransit(from, to, VALID_STORE_FLOW);
            break;
        case "DELIVERY":
            isValid = canTransit(from, to, VALID_DELIVERY_FLOW);
            break;
        case "PAYMENT":
            isValid = canTransit(from, to, PAYMENT_STATUS_TRANSITIONS);
            break;
    }

    if (!isValid) return false;

    // Inter-State Dependencies
    if (type === "ORDER") {
        if (to === OrderStatus.ORDER_PLACED) {
            // Cannot place order if payment is still pending
            const allowedPaymentStatusesForOrderPlaced = [
                PaymentStatus.COMPLETED,
                PaymentStatus.NOT_REQUIRED,
                PaymentStatus.PENDING_AT_DOOR,
            ];

            if (!allowedPaymentStatusesForOrderPlaced.includes(context.paymentStatus)) {
                return false;
            }
        }

        // if (to === OrderStatus.ORDER_CONFIRMED) {
        //     // Require store to have accepted
        //     if (context.storeStatus !== StoreStatus.STORE_ACCEPTED) {
        //         return false;
        //     }
        // }
    }
    if (type === "STORE") {
        const allowedPaymentStatusesForStoreAccepted = [
            PaymentStatus.COMPLETED,
            PaymentStatus.NOT_REQUIRED,
            PaymentStatus.PENDING_AT_DOOR,
        ];
        if (
            to === StoreStatus.STORE_ACCEPTED &&
            context.orderStatus !== OrderStatus.ORDER_PLACED &&
            !allowedPaymentStatusesForStoreAccepted.includes(context.paymentStatus)
        ) {
            return false;
        }
    }

    if (type === "DELIVERY") {
        if (to === DeliveryStatus.DELIVERY_PICKED && context.storeStatus !== StoreStatus.READY_FOR_PICKUP) {
            return false;
        }

        // if (to === DeliveryStatus.DELIVERY_ARRIVED_USER && context.orderStatus !== OrderStatus.DELIVERED) {
        //     return false;
        // }
    }

    return true;
}

export function storeStatusMessage(
    orderStatus: OrderStatus,
    storeStatus: StoreStatus,
    deliveryStatus: DeliveryStatus,
    paymentStatus: PaymentStatus
): {storeStatusMessage:string,deliveryStatusMessage:string,overallStatusMessage:string} {
    let storeStatusMessage:string='';
    let deliveryStatusMessage:string=''
    let overallStatusMessage:string=''

    if(["DELIVERY_PENDING","DELIVERY_ASSIGNED","DELIVERY_ARRIVED_STORE"]?.includes(deliveryStatus)){
        if(storeStatus==='STORE_ASSIGNED'){
            storeStatusMessage = 'Store is confirming your order'
        }else if(storeStatus === 'STORE_ACCEPTED'){
            storeStatusMessage = 'Store has confirmed your order'
        }else if(storeStatus === 'READY_FOR_PICKUP'){
            storeStatusMessage = 'Order Is Ready For Pickup From Store'
        }
    }else{
        storeStatusMessage = 'Order Is Picked From Store'
    }

    if(deliveryStatus === 'DELIVERY_PENDING'){
        deliveryStatusMessage = 'Assinging delivery partner'
    }else{
        deliveryStatusMessage = 'Delivery partner is assinged'
    }

    overallStatusMessage = getOrderProgressView(
        orderStatus,
        storeStatus,
        deliveryStatus,
        paymentStatus
      ).message

    return {
        storeStatusMessage,
        deliveryStatusMessage,
        overallStatusMessage
    }
}


const EXCLUDED_FINAL_ORDER_STATUSES = [
    OrderStatus.CANCELLED_BY_USER,
    OrderStatus.CANCELLED_BY_STORE,
    OrderStatus.CANCELLED_BY_SYSTEM,
    OrderStatus.CANCELLED_AFTER_PICKUP,
    OrderStatus.DELIVERED,
    OrderStatus.RETURN_REQUESTED,
    OrderStatus.RETURN_COMPLETED,
    OrderStatus.EXPIRED,
    OrderStatus.FAILED,
];


export const getFiltersForOverallStatus = (
    status: OrderOverAllStatus
): Partial<shopOrderFilters> => {
    const STATUS_FILTER_MAP: Record<
        OrderOverAllStatus,
        Partial<shopOrderFilters>
    > = {
        // PAYMENT FLOW
        [OrderOverAllStatus.PAYMENT_PENDING]: {
            paymentStatus: PaymentStatus.PENDING,
        },

        [OrderOverAllStatus.PAYMENT_FAILED]: {
            paymentStatus: PaymentStatus.FAILED,
        },

        // ORDER PLACED
        [OrderOverAllStatus.ORDER_PLACED]: {
            orderStatus: OrderStatus.ORDER_PLACED,
            storeStatus: StoreStatus.STORE_ASSIGNED,
        },

        // STORE ACCEPTED
        [OrderOverAllStatus.STORE_ACCEPTED]: {
            storeStatus: StoreStatus.STORE_ACCEPTED,
        },


        // PREPARING
        [OrderOverAllStatus.PREPARING_ORDER]: {
            orderStatus: { $nin: EXCLUDED_FINAL_ORDER_STATUSES },
            storeStatus: { $in: [StoreStatus.STORE_ACCEPTED] },
            paymentStatus: { $in: [PaymentStatus.COMPLETED] },
        },

        // READY FOR PICKUP
        [OrderOverAllStatus.READY_FOR_PICKUP]: {
            orderStatus: { $nin: EXCLUDED_FINAL_ORDER_STATUSES },
            storeStatus: StoreStatus.READY_FOR_PICKUP,
            deliveryStatus: DeliveryStatus.DELIVERY_PENDING,
        },

        // PICKUP / DELIVERY PICKED
        [OrderOverAllStatus.DELIVERY_PICKED]: {
            orderStatus: { $nin: EXCLUDED_FINAL_ORDER_STATUSES },
            deliveryStatus: { $in: [DeliveryStatus.DELIVERY_PICKED, DeliveryStatus.DELIVERY_ARRIVED_USER] },
        },

        // DELIVERY AT STORE
        [OrderOverAllStatus.DELIVERY_ARRIVED_STORE]: {
            deliveryStatus: DeliveryStatus.DELIVERY_ARRIVED_STORE,
        },

        // ARRIVED USER
        [OrderOverAllStatus.DELIVERY_ARRIVED_USER]: {
            deliveryStatus: DeliveryStatus.DELIVERY_ARRIVED_USER,
        },

        // FAILED DELIVERY
        [OrderOverAllStatus.DELIVERY_FAILED]: {
            deliveryStatus: DeliveryStatus.DELIVERY_FAILED,
        },

        // DELIVERED
        [OrderOverAllStatus.DELIVERED]: {
            orderStatus: OrderStatus.DELIVERED,
        },

        // CANCELLED GROUP
        [OrderOverAllStatus.CANCELLED]: {
            orderStatus: {
                $in: [
                    OrderStatus.PENDING,
                    OrderStatus.CANCELLED_BY_USER,
                    OrderStatus.CANCELLED_BY_STORE,
                    OrderStatus.CANCELLED_BY_SYSTEM,
                    OrderStatus.CANCELLED_AFTER_PICKUP,
                ],
            },
        },

        // RETURNS
        [OrderOverAllStatus.RETURN_REQUESTED]: {
            orderStatus: OrderStatus.RETURN_REQUESTED,
        },

        [OrderOverAllStatus.RETURN_COMPLETED]: {
            orderStatus: OrderStatus.RETURN_COMPLETED,
        },

        // OTHER ORDER FAILURES
        [OrderOverAllStatus.FAILED]: {
            orderStatus: OrderStatus.FAILED,
        },

        [OrderOverAllStatus.EXPIRED]: {
            orderStatus: OrderStatus.EXPIRED,
        },

        // PAYMENTS REFUND
        [OrderOverAllStatus.REFUND_INITIATED]: {
            paymentStatus: PaymentStatus.REFUND_INITIATED,
        },

        [OrderOverAllStatus.REFUND_COMPLETED]: {
            paymentStatus: PaymentStatus.REFUND_COMPLETED,
        },

        // Individual cancelled reasons (kept for completeness)
        [OrderOverAllStatus.CANCELLED_BY_USER]: {
            orderStatus: OrderStatus.CANCELLED_BY_USER,
        },
        [OrderOverAllStatus.CANCELLED_BY_STORE]: {
            orderStatus: OrderStatus.CANCELLED_BY_STORE,
        },
        [OrderOverAllStatus.CANCELLED_BY_SYSTEM]: {
            orderStatus: OrderStatus.CANCELLED_BY_SYSTEM,
        },
        [OrderOverAllStatus.CANCELLED_AFTER_PICKUP]: {
            orderStatus: OrderStatus.CANCELLED_AFTER_PICKUP,
        },
    };

    return STATUS_FILTER_MAP[status] || {};
};

