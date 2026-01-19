import { OrderOverAllStatus, PaymentStatus } from "../order/order.enums";

export interface OfflineOrderFilters {
    shopId?: string;
    userId?: string;
    orderStatus?: OrderOverAllStatus;
    paymentStatus?: PaymentStatus;
    startDate?: string;
    endDate?: string;
    createdAt?: { $gte?: Date; $lte?: Date };
    [key: string]: unknown;
}
