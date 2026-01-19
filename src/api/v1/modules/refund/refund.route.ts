import express from 'express';
import { initiateRefund } from './refund.controller';
import validateRequest from '../../../../middlewares/requestValidator';
import { initiateRefundZodSchema } from './refund.validation';

const refundRouter = express.Router()

refundRouter.post('/initiate', validateRequest(initiateRefundZodSchema),initiateRefund)

export default refundRouter;

