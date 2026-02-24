require("dotenv").config?.();

module.exports = {
  port: process.env.PORT || 4003,
  mongoUri: process.env.MONGODB_URI || "mongodb://localhost:27017/order_db",
  rabbitmqUrl: process.env.RABBITMQ_URL || "amqp://localhost:5672",
  productServiceUrl:
    process.env.PRODUCT_SERVICE_URL || "http://localhost:4002"
};

