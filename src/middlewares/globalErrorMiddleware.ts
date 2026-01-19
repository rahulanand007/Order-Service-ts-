import { NextFunction, Request, Response, ErrorRequestHandler } from 'express';
import { httpStatusCode, messages } from '../constants/common.constants';
import { AppError, errorHandler } from '../error/AppError';
import { sendResponse } from '../utils/sendResponse';
import logger from '../logger';
import { handleMongooseError } from '../error/MongooseError';
import { AxiosError } from 'axios';
import { handleAxiosError } from '../error/AxiosError';
// eslint-disable-next-line @typescript-eslint/no-unused-vars
export const globalErrorHandler:ErrorRequestHandler = async (err: Error | AppError, req: Request, res: Response,next:NextFunction): Promise<void> => {
  logger.error(err)
  const mongooseHandledError = handleMongooseError(err);
  if (mongooseHandledError) {
    err = mongooseHandledError;
  }

  // Axios Error Handling
  if ((err as AxiosError).isAxiosError) {
  const axiosErr = err as AxiosError;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const serviceName = (err as any).serviceName;
  const axiosHandled = handleAxiosError(axiosErr, serviceName);
  sendResponse(res, axiosHandled);
  return
}

  if (!(err instanceof AppError)) {
    sendResponse(res, {
      message: messages.SOMETHING_WENT_WRONG,
      statusCode: httpStatusCode.INTERNAL_SERVER_ERROR,
      success: false,
      data:null
    });
    return;
  }

  const errDetails = await errorHandler.handleError(err);
  const { message, statusCode, success } = errDetails || {};
  sendResponse(res, {
    message,
    statusCode,
    success,
    data: err.data ?? null, 
  });
};


  