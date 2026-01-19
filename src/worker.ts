import { config } from 'dotenv';
config();

import logger from './logger';
import startBroker from './messageBrokers/brokers/startBroker';
import { orderTimerRepository } from './redis/schema/orderTimer.schema';
import { TIMER_STATUS, TIMER_TYPE } from './utils/orderTimer';

startBroker()
  .then(() => console.log('✅ Worker broker running'))
  .catch((err) => {
    logger.error('❌ Worker broker failed to start:', err);
    process.exit(1);
  });

export const processTimers = async (): Promise<void> => {
  const now = new Date();

  const activeTimers = await orderTimerRepository.search()
    .where('status').equals(TIMER_STATUS.ACTIVE)
    .and('expiresAt').lte(now)
    .return.all();

  for (const timer of activeTimers) {
    if (timer.timerType === TIMER_TYPE.ACCEPT) {
      //ACCEPT ORDER timer.orderId;
      //START READY TIMER timer.orderId
    } else if (timer.timerType === TIMER_TYPE.READY) {
      // DO SOMETHING ON TIMES EXPIRE
    }

    timer.status = TIMER_STATUS.COMPLETED;
    await orderTimerRepository.save(timer);
  }
};

// Run loop every 5 seconds
setInterval(processTimers, 5000);
