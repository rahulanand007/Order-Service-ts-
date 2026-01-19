import express from "express";
import validateRequest from "../../../../middlewares/requestValidator";
import {
  addDelayController,
  cancelOrderController,
  createOrderController,
  deleteOrderController,
  getAllOrdersController,
  getOrderByIdController,
  getRecentOrdersController,
  getShopOrdersController,
  getUserOrderCountController,
  getUserOrdersController,
  orderRatingController,
  updateOrderController,
  updateOrderStatusController,
  updateOrderWithStatusController,
  verifyOrderWithOtpController,
} from "./order.controller";
import {
  addDelayZodSchema,
  cancelOrderSchema,
  createOrderZodSchema,
  getAllOrdersQuerySchema,
  getRecentOrderSchema,
  getShopOrdersQuerySchema,
  getUserOrdersQuerySchema,
  orderIdParamSchema,
  orderRatingSchemaBody,
  orderUpdateZodSchema,
  shopIdParamsSchema,
  updateOrderStatusSchema,
  userIdParamSchema,
  userIdParamsSchema,
  verifyOtpSchema,
} from "./order.validation";

const orderRouter = express.Router();

orderRouter.post(
  "/",
  validateRequest({ body: createOrderZodSchema }),
  createOrderController
);

orderRouter.get(
  "/user/recent",
  validateRequest(getRecentOrderSchema),
  getRecentOrdersController
)

orderRouter.get(
  "/",
  validateRequest({ query: getAllOrdersQuerySchema }),
  getAllOrdersController
);

orderRouter.get(
  "/user/:userId",
  validateRequest({
    params: userIdParamsSchema,
    query: getUserOrdersQuerySchema,
  }),
  getUserOrdersController
);

orderRouter.get(
  "/shop/:shopId",
  validateRequest({
    params: shopIdParamsSchema,
    query: getShopOrdersQuerySchema,
  }),
  getShopOrdersController
);

orderRouter.get(
  "/:orderId",
  validateRequest({ params: orderIdParamSchema }),
  getOrderByIdController
);

orderRouter.patch(
  "/:orderId",
  validateRequest({ params: orderIdParamSchema, body: orderUpdateZodSchema }),
  updateOrderController
);

orderRouter.put(
  "/:orderId/status",
  validateRequest({
    params: orderIdParamSchema,
    body: updateOrderStatusSchema,
  }),
  updateOrderStatusController
);

orderRouter.delete(
  "/:orderId",
  validateRequest({ params: orderIdParamSchema }),
  deleteOrderController
);

orderRouter.patch(
  "/:orderId/feedback",
  validateRequest({ params: orderIdParamSchema, body: orderRatingSchemaBody }),
  orderRatingController
);

orderRouter.post(
  "/verify-otp",
  validateRequest(verifyOtpSchema),
  verifyOrderWithOtpController
);

orderRouter.post(    //NOTE - temprorary Route for testing (ignore validations)
  "/status",
  updateOrderWithStatusController
)

orderRouter.post(
  "/cancel",
  validateRequest(cancelOrderSchema),
  cancelOrderController
);

orderRouter.post(
  "/:orderId/delay",
  validateRequest(addDelayZodSchema),
  addDelayController
);

orderRouter.get(
  "/user/:userId/count",
  validateRequest({ params: userIdParamSchema }),
  getUserOrderCountController
);


export default orderRouter;
