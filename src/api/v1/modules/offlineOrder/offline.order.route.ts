import express from 'express';
import validateRequest from "../../../../middlewares/requestValidator";
import { createOfflineOrderController, getAllOfflineOrdersController } from "./offline.order.controller";
import { createOfflineOrderZodSchema, getAllOfflineOrdersQuerySchema } from "./offline.order.validation";

const OfflineOrderRouter = express.Router();

OfflineOrderRouter.get(
    "/",
    validateRequest(getAllOfflineOrdersQuerySchema),
    getAllOfflineOrdersController
);

OfflineOrderRouter.post(
    "/",
    validateRequest(createOfflineOrderZodSchema),
    createOfflineOrderController
)

export default OfflineOrderRouter;
