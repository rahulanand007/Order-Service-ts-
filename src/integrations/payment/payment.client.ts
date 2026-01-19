import { axiosInstance } from "../../config/axios.config";
import { baseURL, SERVICE_NAMES } from "../../constants/url.constants";

export const PaymentServiceApi = {
    initiateRefund: async (paymentId:string,orderId: string, amount: number, reason?: string) => {
        try {
            const response = await axiosInstance.post(
                `${baseURL.PAYMENT_SERVICE_URL}/api/v1/payment/refund/initiate`,
                { paymentId,orderId, amount, reason }
            );
            return response.data;
        } catch (err: any) {
            err.serviceName = SERVICE_NAMES.PAYMENT_SERVICE_NAME;
            throw err;
        }
    },
};
