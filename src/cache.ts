import { Redis } from "ioredis";

const redis = new Redis({
  host: "localhost",
  port : 6379
});

export const getCache = async (key: string) => {
  return await redis.get(key);
};

export const setCache = async (key: string, value: string) => {
  await redis.set(key, value, "EX", 60); // 60 sec TTL
};

export const clearCache = async () => {
  await redis.flushall();
};
