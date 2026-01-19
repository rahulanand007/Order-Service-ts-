import { OrderStatus, TransitionTypeEnums } from "../../api/v1/modules/order/order.enums";
import { createOTP, updateOrderWithStatus } from "../../api/v1/modules/order/order.service";
import { OTP_FOR_APPLICATION } from "../../models/otp.model";
import { incrementRedisUserOrderCount } from "../../redis/functions/userOrderRedisService";
import { generateOtp } from "../../utils/utils";
import { publishUserFirstOrderToUserShop } from "../producers/publishUserFirstOrderToUserShop";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const handelPaymentStatusSuccess = async (data: any) => {
 const order = data.data;
 const updatePayload ={
  paymentStatus: order.status,
  paymentId: order.paymentId,
  paymentMetadata: order.paymentMetadata,
 }

  // This is to update the payment details with payment status
  const updatedOrder = await updateOrderWithStatus(
    order.orderId,
    updatePayload,
    TransitionTypeEnums.ORDER,
    OrderStatus.ORDER_PLACED
  )

  // Increment user count in redis which will be called in cart service for faster retrieval
  const newUserOrderCount = await incrementRedisUserOrderCount(updatedOrder.userId);

  // This is to credit the credits after user first order to the user that referred this user
  if (newUserOrderCount === 1) {
    await publishUserFirstOrderToUserShop({
      data: {
        orderId: order.orderId,
        userId: updatedOrder.userId
      }
    })
  };

  const shopOtp = generateOtp(4)
  await createOTP(data.data.orderId, shopOtp, OTP_FOR_APPLICATION.SHOP);
  const userOtp = generateOtp(4)
  await createOTP(data.data.orderId, userOtp, OTP_FOR_APPLICATION.USER);
  console.log("payment status changed to success", data);
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const handelPaymentStatusFailed = async (data: any) => {
  const order = data.data;
  // await updateOrderService(data.data.orderId, {
  //   paymentStatus: data.data.status,
  // });
  await updateOrderWithStatus(
    order.orderId,
    {
      paymentStatus:order.status
    },
    TransitionTypeEnums.ORDER,
    OrderStatus.FAILED
  )
  console.log("payment status changed to failed", data);
};
