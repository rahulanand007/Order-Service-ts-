export enum PaymentStatusEnum {
    Pending = "PENDING",
    Completed = "COMPLETED",
    Failed = "FAILED",
}

export enum OrderStatusEnum {
    Created = "created",
    Confirmed = "confirmed",
    Cancelled = "cancelled",
    Refunded = "refunded",
    Processing = "processing",
    Shipped = "shipped",
    Delivered = "delivered",
    Failed = "failed",
}

export enum CouponSourceEnum {
    User = "USER",
    Shop = "SHOP",
    Admin = 'ADMIN',
}

export enum CouponDiscountTypeEnum {
    Percentage = "percentage",
    Value = "value",
}

export enum UserAddressType {
  HOME = 'HOME',
  WORK = 'WORK',
  FRIENDS_AND_FAMILY = 'FRIENDS_AND_FAMILY',
  OTHERS = "OTHERS"
}


//OrderStatus
export enum OrderStatus {
    PENDING = "PENDING",
    ORDER_PLACED = "ORDER_PLACED",
    // ORDER_CONFIRMED = "ORDER_CONFIRMED",
    CANCELLED_BY_USER = "CANCELLED_BY_USER",
    CANCELLED_BY_STORE = "CANCELLED_BY_STORE",
    CANCELLED_BY_SYSTEM = "CANCELLED_BY_SYSTEM",
    CANCELLED_AFTER_PICKUP = "CANCELLED_AFTER_PICKUP",
    DELIVERED = "DELIVERED",
    RETURN_REQUESTED = "RETURN_REQUESTED",
    RETURN_COMPLETED = "RETURN_COMPLETED",
    EXPIRED = "EXPIRED",
    FAILED = "FAILED"
}

//StoreStatus
export enum StoreStatus {
    STORE_ACCEPTED = "STORE_ACCEPTED",
    // PREPARING_ORDER = "PREPARING_ORDER",
    READY_FOR_PICKUP = "READY_FOR_PICKUP",
    STORE_ASSIGNED = "STORE_ASSIGNED",
}

//DeliveryStatus
export enum DeliveryStatus {
    DELIVERY_PENDING = "DELIVERY_PENDING",
    DELIVERY_ASSIGNED = "DELIVERY_ASSIGNED",
    DELIVERY_ARRIVED_STORE = "DELIVERY_ARRIVED_STORE",
    DELIVERY_PICKED = "DELIVERY_PICKED",
    // IN_TRANSIT = "IN_TRANSIT",
    DELIVERY_ARRIVED_USER = "DELIVERY_ARRIVED_USER",
    DELIVERED = "DELIVERED",
    DELIVERY_FAILED = "DELIVERY_FAILED",
}

export enum PaymentStatus {
    PENDING = "PENDING", // For prepaid, before payment completed
    COMPLETED = "COMPLETED", // Prepaid or COD completed at delivery

    FAILED = "FAILED", // Prepaid failed or rejected
    EXPIRED = "EXPIRED", // Optional - payment link expired

    REFUND_INITIATED = "REFUND_INITIATED", // Refund flow starts
    REFUND_COMPLETED = "REFUND_COMPLETED", // Refund settled to source

    NOT_REQUIRED = "NOT_REQUIRED", // For COD, before pickup
    PENDING_AT_DOOR = "PENDING_AT_DOOR", // Optional - cash to be collected at delivery time
}

export enum TransitionTypeEnums {
    ORDER = "ORDER",
    STORE = "STORE",
    DELIVERY = "DELIVERY",
    PAYMENT = "PAYMENT",
}

export enum OrderOverAllStatus {
    // Payment-related
    PAYMENT_PENDING = "PAYMENT_PENDING",
    PAYMENT_FAILED = "PAYMENT_FAILED",
    REFUND_INITIATED = "REFUND_INITIATED",
    REFUND_COMPLETED = "REFUND_COMPLETED",

    // Order core status
    ORDER_PLACED = "ORDER_PLACED",
    FAILED = "FAILED",
    EXPIRED = "EXPIRED",

    // Cancellation types
    CANCELLED_BY_USER = "CANCELLED_BY_USER",
    CANCELLED_BY_STORE = "CANCELLED_BY_STORE",
    CANCELLED_BY_SYSTEM = "CANCELLED_BY_SYSTEM",
    CANCELLED_AFTER_PICKUP = "CANCELLED_AFTER_PICKUP",
    CANCELLED = "CANCELLED",

    // Return flows
    RETURN_REQUESTED = "RETURN_REQUESTED",
    RETURN_COMPLETED = "RETURN_COMPLETED",

    // Store flow
    STORE_ACCEPTED = "STORE_ACCEPTED",
    PREPARING_ORDER = "PREPARING_ORDER",
    READY_FOR_PICKUP = "READY_FOR_PICKUP",

    // Delivery flow
    DELIVERY_ARRIVED_STORE = "DELIVERY_ARRIVED_STORE",
    DELIVERY_PICKED = "DELIVERY_PICKED",
    DELIVERY_ARRIVED_USER = "DELIVERY_ARRIVED_USER",
    DELIVERY_FAILED = "DELIVERY_FAILED",
    DELIVERED = "DELIVERED",
}


export enum RefundTypeEnum {
    FULL = 'FULL',
    PARTIAL = 'PARTIAL',
}

export enum ChangeByType {
    ADMIN = "admin",
    STORE = "store",
    SYSTEM = "system",
    DELIVERY = "delivery",
}
