import { axiosInstance } from "../../config/axios.config";
import { baseURL, SERVICE_NAMES } from "../../constants/url.constants";

const reserveStock = async ({
  storeId,
  orderId,
  items,
}: {
  storeId: string;
  orderId: string;
  items: { productId: string; quantity: number; variantId?: string }[];
}) => {
  try {
    const response = await axiosInstance.post(
      `${baseURL.INVENTORY_SERVICE_URL}/api/v1/inventory-reservation/reserve`,
      {
        storeId,
        orderId,
        items,
      }
    );
    return response;
  } catch (err) {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (err as any).serviceName = SERVICE_NAMES.INVENTORY_SERVICE_NAME;
    throw err;
  }
};

const releaseStock = async (orderId: string) => {
  try {
    const response = await axiosInstance.post(
      `${baseURL.INVENTORY_SERVICE_URL}/api/v1/inventory-reservation/release/${orderId}`
    );
    return response;
  } catch (err) {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (err as any).serviceName = SERVICE_NAMES.INVENTORY_SERVICE_NAME;
    throw err;
  }
};

const checkAvailability = async (
  availabilityPayload: {
    storeId: string;
    productId: string;
    variantId?: string;
  }[]
) => {
  try {
    const response = await axiosInstance.put(
      `${baseURL.INVENTORY_SERVICE_URL}/api/v1/inventory/availability`,
      availabilityPayload
    );

    return response;
  } catch (err) {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (err as any).serviceName = SERVICE_NAMES.INVENTORY_SERVICE_NAME;
    throw err;
  }
};

const deductStock = async ({
  storeId,
  items,
}: {
  storeId: string;
  items: { productId: string; quantity: number; variantId?: string }[];
}) => {
  try {
    const response = await axiosInstance.put(
      `${baseURL.INVENTORY_SERVICE_URL}/api/v1/inventory/deduct`,
      {
        storeId,
        items,
      }
    );
    return response;
  } catch (err) {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (err as any).serviceName = SERVICE_NAMES.INVENTORY_SERVICE_NAME;
    throw err;
  }
};

const confirmReservation = async (orderId: string) => {
  try {
    const response = await axiosInstance.post(
      `${baseURL.INVENTORY_SERVICE_URL}/api/v1/inventory-reservation/confirm/${orderId}`
    );
    return response;
  } catch (err) {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (err as any).serviceName = SERVICE_NAMES.INVENTORY_SERVICE_NAME;
    throw err;
  }
};

export const inventoryClient = {
  reserveStock,
  releaseStock,
  checkAvailability,
  deductStock,
  confirmReservation
};
