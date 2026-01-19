import { Request, Response, Router } from "express";
import { sendResponse } from "../../../../utils/sendResponse";
import { httpStatusCode } from "../../../../constants/common.constants";

const healthRouter = Router();

healthRouter.get("/health", (req:Request, res:Response) => {
    sendResponse(res,{
    success: true,
    statusCode:httpStatusCode.OK,
    message: "Order service is healthy",
    data:{
        timestamp: new Date()
    },
  })
});

export default healthRouter;