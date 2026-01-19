import mongoose from 'mongoose';
import { AppError } from '../error/AppError';
import { httpStatusCode } from '../constants/common.constants';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const handleMongooseError = (err: any): AppError | null => {
  // Validation Error
  if (err instanceof mongoose.Error.ValidationError) {
    const message = Object.values(err.errors).map((val) => val.message).join(', ');
    return new AppError( httpStatusCode.BAD_REQUEST,message);
  }

  // Cast Error 
  if (err instanceof mongoose.Error.CastError) {
    const message = `Invalid ${err.path}: ${err.value}`;
    return new AppError( httpStatusCode.BAD_REQUEST,message);
  }

  // Duplicate Key Error 
  if (err.code === 11000) {
    const duplicateField = Object.keys(err.keyValue).join(', ');
    const message = `Duplicate value for field(s): ${duplicateField}`;
    return new AppError(httpStatusCode.BAD_REQUEST,message);
  }
  return null; 
};
