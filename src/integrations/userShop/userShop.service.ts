import { Types } from "mongoose";
import { httpStatusCode } from "../../constants/common.constants";
import { AppError } from "../../error/AppError";
import { userShopClient } from "./userShop.client";
import logger from "../../logger";

export const verifyCartAndGetCartItems = async (cartId: string, addressId: string | Types.ObjectId |null, isOffline = false) => {
  const response = await userShopClient.verifyCartAndGetCartItems(
    cartId,
    isOffline ? null : addressId,
    isOffline
  );

  if (response.status !== httpStatusCode.OK || !response.data?.success) {
    throw new AppError(
      httpStatusCode.BAD_REQUEST,
      response.data?.message || "Cart verification failed"
    );
  }
    const items = response.data.data.cart.items.map((item: { productId: string; variantId?: string; quantity: number }) => {
    const obj: { productId: string; quantity: number; variantId?: string } = {
      productId: item.productId,
      quantity: item.quantity,
    };
    if (item.variantId) {
      obj.variantId = item.variantId;
    }
    return obj;
  });

  return {
    cartData: response.data.data,
    items,
  };
};


export const deleteOfflineCart = async (cartId: string): Promise<void> => {
  try {
    const response = await userShopClient.deleteOfflineCart(cartId);

    if (response.status === httpStatusCode.OK && response.data?.success) {
      logger.info(`Offline cart deleted successfully`, { cartId });
    } else {
      logger.warn(`Offline cart deletion returned non-success`, {
        cartId,
        response: response.data,
      });
    }
  } catch (err) {
    logger.error(`Failed to delete offline cart`, {
      cartId,
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      error: (err as any).message,
    });
  }
};
