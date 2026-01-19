import { NextFunction, Request, Response } from 'express';
import { ZodError, ZodIssue, ZodSchema } from 'zod';
import { httpStatusCode } from '../constants/common.constants';
import logger from '../logger';
import { sendResponse } from '../utils/sendResponse';

interface ValidationSchemas {
  body?: ZodSchema;
  query?: ZodSchema;
  params?: ZodSchema;
}

function flattenZodErrors(error: ZodError): ZodIssue[] {
  // Handle union errors specifically
  return error.errors.flatMap((issue) => {
    if (issue.code === 'invalid_union' && 'unionErrors' in issue) {
      return issue.unionErrors.flatMap((unionErr: ZodError) => unionErr.errors);
    }
    return [issue];
  });
}

const validateRequest =
  (schemas: ValidationSchemas) =>
    async (req: Request, res: Response, next: NextFunction): Promise<void> => {
      try {
        if (schemas.body) {
          const parsed = await schemas.body.parseAsync(req.body ?? {});
          req.body = parsed; 
        }

        if (schemas.query) {
          const parsed = await schemas.query.parseAsync(req.query ?? {});
          Object.assign(req.query, parsed);
        }

        if (schemas.params) {
          const parsed = await schemas.params.parseAsync(req.params ?? {});
          req.params = parsed;
        }

        next();
      } catch (error) {
        logger.error('Validation error:', error);

        if (error instanceof ZodError) {
          const flattened = flattenZodErrors(error);
          const formattedErrors = flattened.map((err) => ({
            path: err.path.join('.'),
            message: err.message,
          }));

          sendResponse(res, {
            success: false,
            statusCode: httpStatusCode.BAD_REQUEST,
            message: `${formattedErrors[0]?.path || ''}: ${formattedErrors[0]?.message || 'Validation failed'}`,
            data: formattedErrors,
          });
        } else {
          next(error);
        }
      }
    };

export default validateRequest;

