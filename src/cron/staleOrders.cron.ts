import cron from 'node-cron';
import Order from '../models/order.model';
import logger from '../logger';
import { OrderStatus, PaymentStatus } from '../api/v1/modules/order/order.enums';

export const initStaleOrdersCron = () => {

    cron.schedule('*/10 * * * *', async () => {
        try {
            const now = new Date();
            const tenMinutesAgo = new Date(now.getTime() - 10 * 60 * 1000);
            const twentyFourHoursAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000);

            const result = await Order.updateMany(
                {
                    orderStatus: OrderStatus.PENDING,
                    paymentStatus: PaymentStatus.PENDING,
                    createdAt: {
                        $lt: tenMinutesAgo,
                        $gt: twentyFourHoursAgo
                    }
                },
                {
                    $set: {
                        orderStatus: OrderStatus.FAILED,
                        paymentStatus: PaymentStatus.FAILED,
                        updatedAt: new Date()
                    }
                }
            );

            logger.info(`[Cron] FAILED PENDING Orders Updated: ${result.modifiedCount}`);
        } catch (err) {
            logger.error(`[Cron] Error in staleOrders cron`, err);
        }
    });

    logger.info("[Cron] staleOrders Cron Initialized (runs every 10 minutes)");
};
