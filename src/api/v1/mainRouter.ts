import express from "express";
import healthRouter from "./modules/health/health.route";
import OfflineOrderRouter from "./modules/offlineOrder/offline.order.route";
import orderRouter from "./modules/order/order.route";
import refundRouter from "./modules/refund/refund.route";

const mainRouter = express.Router();

mainRouter.use('/health', healthRouter);
mainRouter.use('/order/offline',OfflineOrderRouter)
mainRouter.use('/order', orderRouter);
mainRouter.use('/refund', refundRouter)


export default mainRouter;
