import { Redis } from "ioredis";
import dotenv from "dotenv"

dotenv.config();

const redis = new Redis({
  host: process.env.REDIS_HOST || "localhost",
  port : process.env.REDIS_PORT ? parseInt(process.env.REDIS_PORT) : 6379,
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
