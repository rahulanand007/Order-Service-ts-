import { Repository, Schema } from 'redis-om';
import { redisClient } from '..';
import { RedisSchemaName } from '../costant';

let userOrderCountRepository: Repository;

export const initializeUserOrderCountRepository = async (): Promise<void> => {
    const schema = new Schema(RedisSchemaName.USER_ORDER_COUNT, {
        userId: { type: 'string' },
        count: { type: 'number' },
        lastUpdated: { type: 'date' },
    }, {
        dataStructure: 'JSON',
    });

    userOrderCountRepository = new Repository(schema, redisClient);
    await userOrderCountRepository.createIndex();
};

export const getUserOrderCountRepository = (): Repository => userOrderCountRepository;
