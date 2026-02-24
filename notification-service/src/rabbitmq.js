const amqp = require("amqplib");
const { rabbitmqUrl } = require("./config");
const logger = require("./logger");

const EXCHANGE = "order_events";

async function startConsumer() {
  const connection = await amqp.connect(rabbitmqUrl);
  connection.on("error", (err) =>
    logger.error("RabbitMQ connection error (notification-service)", err)
  );
  connection.on("close", () =>
    logger.warn("RabbitMQ connection closed (notification-service)")
  );

  const channel = await connection.createChannel();
  await channel.assertExchange(EXCHANGE, "fanout", { durable: true });

  const q = await channel.assertQueue("notification-service-order-events", {
    durable: true
  });
  await channel.bindQueue(q.queue, EXCHANGE, "");

  logger.info(
    `Notification service consuming from exchange ${EXCHANGE}, queue ${q.queue}`
  );

  channel.consume(
    q.queue,
    (msg) => {
      if (!msg) return;
      try {
        const payload = JSON.parse(msg.content.toString());
        handleEvent(payload);
        channel.ack(msg);
      } catch (err) {
        logger.error("Failed to process message", err);
        channel.nack(msg, false, false);
      }
    },
    { noAck: false }
  );
}

function handleEvent(event) {
  if (event.type === "order.created") {
    const order = event.data;
    logger.info(
      `Sending notification for order.created: orderId=${order.id}, userId=${order.userId}, total=${order.totalAmount} ${order.currency}`
    );
  } else {
    logger.info(`Received unsupported event type: ${event.type}`);
  }
}

module.exports = {
  startConsumer
};

