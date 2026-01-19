export enum RedisSchemaName {
  ORDER_ETA = 'OrderETA',
  ORDER_TIMER = 'OrderTimer',
  USER_ORDER_COUNT = 'UserOrderCount'
}


export const USER_ORDER_COUNT_EXPIRATION_SECONDS = 60 * 60 * 24 * 30; //30 days
