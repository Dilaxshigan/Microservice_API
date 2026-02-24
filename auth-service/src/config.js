require("dotenv").config?.();

module.exports = {
  port: process.env.PORT || 4001,
  mongoUri: process.env.MONGODB_URI || "mongodb://localhost:27017/auth_db",
  redisUrl: process.env.REDIS_URL || "redis://localhost:6379",
  jwtSecret: process.env.JWT_SECRET || "change_me_in_prod",
  rabbitmqUrl: process.env.RABBITMQ_URL || "amqp://localhost:5672"
};

