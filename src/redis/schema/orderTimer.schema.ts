import { Repository, Schema } from 'redis-om';
import { redisClient } from '..';
import { RedisSchemaName } from '../costant';

export const orderTimerSchema = new Schema(
    RedisSchemaName.ORDER_TIMER,
    {
        orderId: { type: 'string' },
        polyline: { type: 'string' },
        shopToUserEta: { type: 'number' },
        shopToUserDistance: { type: 'number' },
        googleEta: { type: 'number' },
        shopLocation: { type: 'string' },
        userLocation: { type: 'string' },
        riderLocation: { type: 'string' },
    },
    {
        dataStructure: 'JSON',
    },
);

export let orderTimerRepository: Repository;


export const initializeOrderTimerRepository = async () => {
    orderTimerRepository = new Repository(orderTimerSchema, redisClient);
    await orderTimerRepository.createIndex();
};
