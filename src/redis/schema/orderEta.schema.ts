import { Repository, Schema } from 'redis-om';
import { redisClient } from '..';
import { RedisSchemaName } from '../costant';

export const orderEtaSchema = new Schema(
    RedisSchemaName.ORDER_ETA,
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

export let orderEtaRepository: Repository;


export const initializeOrderEtaRepository = async () => {
    orderEtaRepository = new Repository(orderEtaSchema, redisClient);
    await orderEtaRepository.createIndex();
};
