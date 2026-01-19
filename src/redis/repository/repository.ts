import { initializeOrderEtaRepository } from "../schema/orderEta.schema";
import { initializeOrderTimerRepository } from "../schema/orderTimer.schema";
import { initializeUserOrderCountRepository } from "../schema/userOrderCount.schema";


export const initializedRedisRepository = async (): Promise<void> => {
  await initializeOrderEtaRepository();
  await initializeOrderTimerRepository()
  await initializeUserOrderCountRepository()
};
