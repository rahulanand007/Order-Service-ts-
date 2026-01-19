import {
  CreateOrderInput,
  inventoryPayloadDTO,
  OrderItem,
} from "../../api/v1/modules/order/order.types";
import { httpStatusCode } from "../../constants/common.constants";
import { inventoryMessages } from "../../constants/order.constants";
import { SAMPLE_IMAGE_URL } from "../../constants/url.constants";
import { AppError } from "../../error/AppError";
import { inventoryClient } from "./inventory.client";

export const reserveStock = async ({
  storeId,
  orderId,
  items,
}: {
  storeId: string;
  orderId: string;
  items: { productId: string; quantity: number; variantId?: string }[];
}) => {
    const response = await inventoryClient.reserveStock({
      storeId,
      orderId,
      items,
    });

    if (response.status !== httpStatusCode.OK || !response.data?.success) {
      throw new AppError(
        httpStatusCode.BAD_REQUEST,
        response.data?.message || inventoryMessages.INVENTORY_RESERVATION_FAILED
      );
    }

    return response.data;
};

export const releaseStock = async (orderId: string) => {
    const response = await inventoryClient.releaseStock(orderId);

    if (response.status !== httpStatusCode.OK || !response.data?.success) {
      throw new AppError(
        httpStatusCode.BAD_REQUEST,
        response.data?.message || inventoryMessages.INVENTORY_RELEASE_FAILED
      );
    }

    return response.data;
};

export const checkInventoryAvailabilityAndProductDetails = async (
  order: CreateOrderInput
) => {
    const availabilityPayload = order.items.map((item: OrderItem) => {
      const obj: inventoryPayloadDTO = {
        storeId: order.shopId,
        productId: item.productId,
      };
      if (item.variantId) {
        obj.variantId = item.variantId;
      }
      return obj;
    });

    const response =
      await inventoryClient.checkAvailability(availabilityPayload);

    if (response.status !== httpStatusCode.OK || !response.data?.success) {
      throw new AppError(
        httpStatusCode.BAD_REQUEST,
        response.data?.message || inventoryMessages.INVENTORY_AVAILABILITY_CHECK_FAILED
      );
    }

    const inventoryResults = response.data.data;


    const unavailableItems = inventoryResults.filter(
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      (item: any) => !item.available
    );

    if (unavailableItems.length > 0) {
      throw new AppError(
        httpStatusCode.BAD_REQUEST,
        inventoryMessages.SOME_PRODUCTS_NOT_AVAILABLE,
        {
          unavailableItems: unavailableItems,
        }
      );
    }

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    order.items = inventoryResults.map((invItem: any) => {
      const matchedItem = order.items.find(
        (item) =>
          item.productId === invItem.product._id &&
          item.variantId === (invItem.variant._id || null)
      );
      const quantity = matchedItem?.quantity || 1;

      if (invItem.stockQuantity < quantity) {
        throw new AppError(
          httpStatusCode.BAD_REQUEST,
          `Insufficient stock for product ${invItem.product.name}`
        );
      }

      return {
        productId: invItem.product._id,
        productName: invItem.product.name,
        productImage: invItem.product.images?.[0] || SAMPLE_IMAGE_URL,
        quantity,
        unitPrice: invItem.sellingPrice,
        productDiscount: invItem.productDiscount ?? 0,
        variantId: invItem.variant._id || null,
        totalPrice: invItem.sellingPrice * quantity,
      };
    });
    return order;
};

export const deductStock = async ({
  storeId,
  items,
}: {
  storeId: string;
  items: { productId: string; quantity: number; variantId?: string }[];
}) => {
  const response = await inventoryClient.deductStock({
    storeId,
    items,
  });

  if (response.status !== httpStatusCode.OK || !response.data?.success) {
    throw new AppError(
      httpStatusCode.BAD_REQUEST,
      response.data?.message || inventoryMessages.INVENTORY_DEDUCTION_FAILED
    );
  }

  return response.data;
};


export const confirmInventoryReservation = async ({
  orderId,
}: {
  orderId: string;
}) => {
  const response = await inventoryClient.confirmReservation(orderId);

  if (response.status !== httpStatusCode.OK || !response.data?.success) {
    throw new AppError(
      httpStatusCode.BAD_REQUEST,
      response.data?.message ||
      inventoryMessages.INVENTORY_CONFIRMATION_FAILED
    );
  }

  return response.data;
};
