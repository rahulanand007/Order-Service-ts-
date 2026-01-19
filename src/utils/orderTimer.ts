// src/services/orderTimer.service.ts
import { redisRepositoryOperations } from '../redis/operations/repositoryOperations';
import { orderTimerRepository } from '../redis/schema/orderTimer.schema';


export const enum TIMER_TYPE {
    ACCEPT = 'ACCEPT',
    READY = 'READY',
}

export const enum TIMER_STATUS {
    ACTIVE = 'ACTIVE',
    COMPLETED = 'COMPLETED',
    CANCELLED = 'CANCELLED',
}

const enum TIMES {
    ACCEPT_TIME_MS = 30_000, // 30 seconds
    READY_TIME_MS = 15 * 60_000, // 15 minutes
    ACCEPT_TIME_SEC = 30, // 30 seconds
    READY_TIME_SEC = 15 * 60, // 15 minutes
}



export const startAcceptTimer = async (orderId: string): Promise<void> => {
    const expiresAt = new Date(Date.now() + 30_000);
    await redisRepositoryOperations.createEntity(orderTimerRepository, orderId, {
        orderId,
        timerType: TIMER_TYPE.ACCEPT,
        status: TIMER_STATUS.ACTIVE,
        expiresAt,
        remainingMs: TIMES.ACCEPT_TIME_MS,
    }, TIMES.ACCEPT_TIME_SEC);
};
