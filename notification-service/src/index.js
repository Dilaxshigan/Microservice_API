const express = require("express");
require("express-async-errors");
const morgan = require("morgan");
const helmet = require("helmet");
const cors = require("cors");
const { port } = require("./config");
const logger = require("./logger");
const { startConsumer } = require("./rabbitmq");

const app = express();

app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(morgan("dev"));

app.get("/health", (req, res) => {
  res.json({ status: "ok", service: "notification-service" });
});

// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  logger.error("Unhandled error in notification-service", err);
  res.status(500).json({ message: "Internal server error" });
});

async function start() {
  await startConsumer();

  app.listen(port, () => {
    logger.info(`Notification service listening on port ${port}`);
  });
}

start().catch((err) => {
  logger.error("Failed to start notification service", err);
  process.exit(1);
});

