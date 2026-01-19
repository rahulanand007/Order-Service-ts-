/* eslint-disable @typescript-eslint/no-explicit-any */
import { AxiosError } from 'axios';
import { httpStatusCode, messages } from '../constants/common.constants';

export const handleAxiosError = (err: AxiosError, serviceName?: string) => {
  const statusCode = err.response?.status || httpStatusCode.INTERNAL_SERVER_ERROR;

  const message =
    (err.response?.data as any)?.message ||
    (err.response?.data as any)?.error ||
    err.message ||
    messages.SOMETHING_WENT_WRONG;

  return {
    message: `[${serviceName || 'Unknown Service'}]: ${message}`,
    statusCode,
    success: false,
    data: null,
  };
};
