import { Request, Response } from "express";
import { getCache, setCache } from "./cache.js";
import axios from "axios";

export const handleProxy = (originURL: string) => {
  const cb = async (req: Request, res: Response) => {
    const cacheKey = req.originalUrl;
    const cached = await getCache(cacheKey);

    if (cached) {
      res.json(JSON.parse(cached));
      console.error(`cache hit for ${cacheKey}`);
      return;
    }

    console.error("CACHE MISS : ", cacheKey);
    console.error("Forwarding to:", `${originURL}${req.originalUrl}`);

    const { host, origin, connection, ...safeHeaders } = req.headers;

    try {
      const response = await axios({
        method: req?.method,
        url: `${originURL}${req.originalUrl}`,
        headers: safeHeaders,
        data: req.body,
      });

      console.error(response.data);
      await setCache(cacheKey, JSON.stringify(response.data));

      res.status(response.status).json(response.data);
    } catch (Err: any) {
      res.status(500).json({ error: Err.message });
    }
  };
  return cb;
};
