import { Repository } from 'redis-om';
import { redisClient } from '..';
import { recordAnyType } from '../../types/any.type';

class RedisRepositoryOperations {
  public async createEntity(repository: Repository, entityId: string, entityData: object, expirationTimeInSeconds?: number): Promise<string> {
    console.log('Creating entity with ID:', entityId, 'and data:', entityData);
    await repository.save(entityId, entityData);
    if (expirationTimeInSeconds) {
      await repository.expire(entityId, expirationTimeInSeconds);
    }
    return entityId;
  }

  public async findEntityById(repository: Repository, entityId: string): Promise<recordAnyType> {
    const entity = await repository.fetch(entityId);
    return entity;
  }

  public async updateEntityById(repository: Repository, entityId: string, updates: Record<string, number | string | boolean>, expirationTimeInSeconds?: number): Promise<void> {
    console.log('Updating entity with ID:', entityId, 'and data:', updates);

    const entity = await repository.fetch(entityId);
    for (const key in updates) {
      entity[key] = updates[key];
    }
    await repository.save(entity);
    if (expirationTimeInSeconds) {
      await repository.expire(entityId, expirationTimeInSeconds);
    }
  }

  public async deleteEntityById(repository: Repository, entityId: string): Promise<void> {
    await repository.remove(entityId);
  }
  public async getEntityByFiled(repository: Repository, filed: string, value: string | number | Date): Promise<object> {
    await repository.createIndex();
    const data = await repository.search().where(filed).equals(value).returnAll();
    return data;
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  public async deleteEntitiesByField(repository: Repository<any>, field: string, value: string | number | Date): Promise<number> {
    await repository.createIndex();
    const entities = await repository.search().where(field).equals(value).allKeys();
    if (entities.length === 0) {
      return 0;
    }
    redisClient.del(entities);

    return entities.length;
  }

  public async updateEntityExpirationTime(repository: Repository, entityId: string, expirationTimeInSeconds: number): Promise<void> {
    await repository.expire(entityId, expirationTimeInSeconds);
  }

  public async getAllContainingField(repository: Repository, field: string, values: string[]): Promise<object[]> {
    await repository.createIndex();

    const allData = await repository.search().returnAll();

    const filteredData = allData.filter((item: recordAnyType) => values.includes(item[field]));

    return filteredData;
  }

  public async getAllEntities(repository: Repository): Promise<object[]> {
    await repository.createIndex();
    const data = await repository.search().returnAll();
    return data;
  }

  public async setKeyWithExpiry(key: string, value: string, expirationTimeInSeconds: number): Promise<void> {
    await redisClient.set(key, value, {
      EX: expirationTimeInSeconds,
    });
  }

  public async getKey(key: string): Promise<string | null> {
    return await redisClient.get(key);
  }
}
export const redisRepositoryOperations = new RedisRepositoryOperations();
