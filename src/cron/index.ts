import logger from '../logger';
import { initStaleOrdersCron } from './staleOrders.cron';

export const initializeCrons = () => {
    logger.info("[Cron] Initializing cron jobs...");

    initStaleOrdersCron();
};
