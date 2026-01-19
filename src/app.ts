
import cookieParser from 'cookie-parser';
import cors from 'cors';
import express, { Request, Response } from 'express';
import { httpStatusCode, messages } from './constants/common.constants';
import { globalErrorHandler } from './middlewares/globalErrorMiddleware';
import { sendResponse } from './utils/sendResponse';
import mainRouter from './api/v1/mainRouter';
import { combinedDoc, swaggerUi } from './swagger/swagger';


const app = express();

const allowedOrigins = '*';
app.use(
  cors({
    origin: allowedOrigins,
    credentials: false,
  }),
);

app.use(cookieParser());
app.use(express.json());
app.use((req, res, next) => {
  console.log(req.method, req.url);
  console.log(req.body);
  console.log(req.params);
  console.log(req.query);
  next();
})
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(combinedDoc));

app.use('/api/v1',mainRouter);

app.use((req: Request, res: Response) => {
  sendResponse(res, {
    message: messages.INVALID_ROUTE_REQUESTED,
    statusCode: httpStatusCode.NOT_FOUND,
    success: false,
  });
});

app.use(globalErrorHandler);
export default app;
