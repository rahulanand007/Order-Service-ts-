import { RoutePayload } from "../../api/v1/modules/order/order.types";
import { axiosInstance } from "../../config/axios.config";
import { baseURL, SERVICE_NAMES } from "../../constants/url.constants";

const getRoutePaths = async (routesPayload: { routes: RoutePayload[] } | null) => {
  if (!routesPayload) return { data: [] };
  try {
    const response = await axiosInstance.post(
      `${baseURL.DELIVERY_SERVICE_URL}/api/v1/path/driving-routes`,
      routesPayload
    );
    return response;
  } catch (err) {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (err as any).serviceName = SERVICE_NAMES.DELIVERY_SERVICE;
    throw err;
  }
};

const getRiderLatestLocation = async (riderId: string) => {
  try {
    const response = await axiosInstance.get(
      `${baseURL.DELIVERY_SERVICE_URL}/api/v1/rider/${riderId}/location`,
    );
    return response?.data?.data?.coordinates;
  } catch (err) {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (err as any).serviceName = SERVICE_NAMES.DELIVERY_SERVICE;
    throw err;
  }
};
export const deliveryClient = {
  getRoutePaths,
  getRiderLatestLocation
};
