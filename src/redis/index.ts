import { RedisClientType } from '@redis/client';
import { createClient } from 'redis';
// import { initializeCartRepository } from '../api/v1/modules/Cart/cart.redis.schema';
import logger from '../logger';
import { callbacks } from './functions/eventCallbacks';
import { initializedRedisRepository } from './repository/repository';

export const redisClient = createClient({
  url: process.env.REDIS_URL,
});

export const pubClient: RedisClientType = createClient({
  url: process.env.REDIS_URL,
});

export const subClient: RedisClientType = pubClient.duplicate();

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const subscribeKeyExpirationEvent: any = async (): Promise<void> => {
  try {
    await subClient.subscribe('__keyevent@0__:expired', async (message) => {
      let params;
      if (message.includes('_')) {
        params = message.split('_');
      } else {
        return;
      }
      if (params[0] in callbacks) {
        await callbacks[params[0] as keyof typeof callbacks](params);
      }
    });
  } catch (error) {
    logger.error('Error checking key expiration:', error);
    throw error;
  }
};

export const initializeRedisClients = async (): Promise<void> => {
  try {
    redisClient.on('connect', async (err) => {
      if (!err) {
        redisClient.CONFIG_SET('notify-keyspace-events', 'Ex');
      }
      await subscribeKeyExpirationEvent();
      logger.info('Redis connection successfully !!');
    });

    redisClient.on('ready', async () => {
      logger.info(`Redis client is ready on ${process.env.REDIS_URL}`);
      await initializedRedisRepository();
    });

    redisClient.on('error', (err: Error) => logger.error('Redis Client error:', err));
    redisClient.on('end', () => {
      logger.error('redis client disconnected');
    });
    pubClient.on('error', (err: Error) => logger.error('Redis Pub Client error:', err));
    subClient.on('error', (err: Error) => logger.error('Redis Sub Client error:', err));

    process.on('SIGINT', () => {
      redisClient.quit();
      process.exit(0);
    });

    await redisClient.connect();
    await pubClient.connect();
    await subClient.connect();
  } catch (err) {
    logger.error('Error connecting Redis clients:', err);
  }
};
