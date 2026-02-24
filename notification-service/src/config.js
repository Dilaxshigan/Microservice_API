require("dotenv").config?.();

module.exports = {
  port: process.env.PORT || 4004,
  rabbitmqUrl: process.env.RABBITMQ_URL || "amqp://localhost:5672"
};

