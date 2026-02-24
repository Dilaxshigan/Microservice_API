const amqp = require("amqplib");
const { rabbitmqUrl } = require("./config");
const logger = require("./logger");

let channel;
const EXCHANGE = "order_events";

async function connectRabbit() {
  const connection = await amqp.connect(rabbitmqUrl);
  connection.on("error", (err) => logger.error("RabbitMQ connection error", err));
  connection.on("close", () =>
    logger.warn("RabbitMQ connection closed (order-service)")
  );

  channel = await connection.createChannel();
  await channel.assertExchange(EXCHANGE, "fanout", { durable: true });

  logger.info(`Order service connected to RabbitMQ at ${rabbitmqUrl}`);
}

async function publishOrderCreated(order) {
  if (!channel) {
    logger.error("Cannot publish order.created, channel not initialized");
    return;
  }
  const payload = {
    type: "order.created",
    data: {
      id: order._id,
      userId: order.userId,
      status: order.status,
      totalAmount: order.totalAmount,
      currency: order.currency,
      items: order.items
    }
  };

  channel.publish(
    EXCHANGE,
    "",
    Buffer.from(JSON.stringify(payload)),
    { persistent: true }
  );
  logger.info(`Published order.created event for order ${order._id}`);
}

module.exports = {
  connectRabbit,
  publishOrderCreated
};

