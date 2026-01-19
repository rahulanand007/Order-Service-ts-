import { getUserOrderCountService } from "../../api/v1/modules/order/order.service";
import logger from "../../logger";
import { USER_ORDER_COUNT_EXPIRATION_SECONDS } from "../costant";
import { redisRepositoryOperations } from "../operations/repositoryOperations";
import { getUserOrderCountRepository } from "../schema/userOrderCount.schema";


// eslint-disable-next-line @typescript-eslint/no-unused-vars
interface IUserOrderCount {
    entityId: string;
    userId: string;
    count: number;
    lastUpdated: string;
}

export const incrementRedisUserOrderCount = async (userId: string): Promise<number> => {
    const repo = getUserOrderCountRepository();
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const existing = await redisRepositoryOperations.getEntityByFiled(repo, 'userId', userId) as any[];

    let currentCount = 0;

    if (existing && existing.length > 0) {
        currentCount = Number(existing[0].count) || 0;
    } else {
        // Redis expired or not found — rehydrate from DB
        currentCount = await getUserOrderCountService(userId);
    }

    const newCount = currentCount + 1;
    const entityId = `user:${userId}`;

    await redisRepositoryOperations.updateEntityById(
        repo,
        entityId,
        {
            userId,
            count: newCount,
            lastUpdated: new Date().toISOString(),
        },
        USER_ORDER_COUNT_EXPIRATION_SECONDS
    );

    return newCount;
};


export const getUserOrderCount = async (userId: string): Promise<number> => {
    const repo = getUserOrderCountRepository();
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const data = await redisRepositoryOperations.getEntityByFiled(repo, 'userId', userId) as any[];
    return data && data.length > 0 ? Number(data[0].count) : 0;
};


export const upsertUserOrderCountCache = async (userId: string, count: number): Promise<void> => {
    try {
        const repo = getUserOrderCountRepository();
        const entityId = `user:${userId}`;

        await redisRepositoryOperations.createEntity(
            repo,
            entityId,
            {
                userId,
                count,
                lastUpdated: new Date().toISOString(),
            },
            USER_ORDER_COUNT_EXPIRATION_SECONDS
        );

        logger.info(`[REDIS UPSERT] user:${userId} -> count:${count}`);
    } catch (error) {
        logger.error(`Failed to upsert Redis for user:${userId}: ${(error as Error).message}`);
    }
};


export const decrementRedisUserOrderCount = async (userId: string): Promise<number> => {
    const repo = getUserOrderCountRepository();
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const existing = await redisRepositoryOperations.getEntityByFiled(repo, 'userId', userId) as any[];

    let currentCount = 0;
    if (existing && existing.length > 0) {
        currentCount = Number(existing[0].count) || 0;
    } else {
        // Rehydrate from DB (fallback)
        currentCount = await getUserOrderCountService(userId);
    }

    const newCount = Math.max(currentCount - 1, 0); // prevent negatives
    const entityId = `user:${userId}`;

    await redisRepositoryOperations.updateEntityById(
        repo,
        entityId,
        {
            userId,
            count: newCount,
            lastUpdated: new Date().toISOString(),
        },
        USER_ORDER_COUNT_EXPIRATION_SECONDS
    );

    return newCount;
};

