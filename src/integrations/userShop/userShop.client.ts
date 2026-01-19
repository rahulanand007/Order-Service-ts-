import { Types } from "mongoose";
import { axiosInstance } from "../../config/axios.config";
import { baseURL, SERVICE_NAMES } from "../../constants/url.constants";

const verifyCartAndGetCartItems = async (cartId: string, addressId: string | Types.ObjectId | null, isOffline = false) => {
  try{
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const params: Record<string, any> = { cartId };
    if (!isOffline && addressId) {
      params.addressId = addressId;
    }
    if (isOffline) {
      params.isOffline = true;
    }

    const response = await axiosInstance.get(`${baseURL.USER_SHOP_SERVICE_URL}/api/v1/cart/verify-cart`,
      { params }
    )

    return response
  } catch (err) {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (err as any).serviceName = SERVICE_NAMES.USER_SHOP_SERVICE_NAME;
    throw err;
  }
}

const deleteOfflineCart = async (cartId: string) => {
  try {
    console.log(`${baseURL.USER_SHOP_SERVICE_URL}/api/v1/cart/offline/${cartId}`)
    const response = await axiosInstance.delete(
      `${baseURL.USER_SHOP_SERVICE_URL}/api/v1/cart/offline/${cartId}`
    );

    return response;
  } catch (err) {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (err as any).serviceName = SERVICE_NAMES.USER_SHOP_SERVICE_NAME;
    throw err;
  }
};

export const userShopClient = {
    verifyCartAndGetCartItems,
    deleteOfflineCart
}
