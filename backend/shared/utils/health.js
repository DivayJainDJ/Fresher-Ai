import mongoose from "mongoose";
import redis from "../redis/redis.js";

// `db` is the mongoose connection the calling service actually opened.
// Each service resolves its own mongoose copy, so checking this module's
// import alone can report a connection that was never established.
export const dependencyHealth = async (service, res, db = mongoose.connection) => {
  try {
    const [redisStatus] = await Promise.all([redis.ping()]);
    if (redisStatus !== "PONG") throw new Error("Redis did not respond with PONG");
    if (!db || db.readyState !== 1) throw new Error("MongoDB is not connected");
    if (db.db) await db.db.admin().ping();
    return res.status(200).json({ status: "ok", service, dependencies: { redis: "ok", mongodb: "ok" } });
  } catch (error) {
    return res.status(503).json({ status: "error", service, message: error.message });
  }
};
