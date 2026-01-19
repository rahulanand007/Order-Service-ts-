export enum messageConstants {
  ORDER_CREATED = "Order Created",
  ORDERS_FETCHED = "Orders Fetched Sucessfully",
  ORDER_FETCHED = "Order Fetched Sucessfully",
  ORDER_UPDATED = "Order Updated Successfully",
  ORDER_DELETED = "Order Deleted Successfully",
  ORDER_CREATION_FAILED_ROLLED_BACK_CHANGES = "Order creation failed. Rolled back changes",
  ORDER_STATUS_UPDATED = "Order Status Updated Successfully",
  ORDER_RATING_CREATED = "Your feedback has been saved — thanks for helping us improve!",
  ORDER_PICKED = "Order Picked",
  ORDER_DELIVERED = "Order Delivered",
  ORDER_CANCELLED = "Order Cancelled Successfully",
  ORDER_DELAY_ADDED = "Order delay recorded successfully",
  ORDER_NOT_FOUND = 'Order not found',
  ORDER_COUNT_FETCHED = 'User order count fetched successfully'
}

export enum orderEventConstants {
  ORDER_PAYMENT_UPDATED = "ORDER_PAYMENT_UPDATED",
  ORDER_DELIVERY_ASSIGNED = "ORDER_DELIVERY_ASSIGNED",
  ORDER_ADDRESS_UPDATED = "ORDER_ADDRESS_UPDATED",
  ORDER_STATUS_UPDATED = "ORDER_STATUS_UPDATED",
}

export enum inventoryMessages {
  SOME_PRODUCTS_NOT_AVAILABLE = "Some products are not available",
  INVENTORY_RESERVATION_FAILED = "Inventory reservation failed",
  INVENTORY_RELEASE_FAILED = "Inventory release failed",
  INVENTORY_AVAILABILITY_CHECK_FAILED = "Inventory availability check failed",
  INVENTORY_DEDUCTION_FAILED = "Failed to deduct stock from inventory",
  INVENTORY_CONFIRMATION_FAILED = "Inventory Confirmation failed"
}

export enum cartMessages {
  USER_ADDRESS_NOT_FOUND = "User address not found",
  SHOP_DETAILS_MISSING = "Shop details missing",
  CART_ID_REQUIRED = "Cart Id is required",
  INVALID_CART_ID = "Invalid cart Id"
}
