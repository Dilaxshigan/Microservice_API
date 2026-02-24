const Redis = require("ioredis");
const { redisUrl } = require("./config");
const logger = require("./logger");

const redis = new Redis(redisUrl);

redis.on("connect", () => {
  logger.info(`Auth service connected to Redis at ${redisUrl}`);
});

redis.on("error", (err) => {
  logger.error("Redis error", err);
});

module.exports = redis;

