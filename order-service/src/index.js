const express = require("express");
require("express-async-errors");
const morgan = require("morgan");
const helmet = require("helmet");
const cors = require("cors");
const { connectMongo } = require("./db");
const { connectRabbit } = require("./rabbitmq");
const { port } = require("./config");
const logger = require("./logger");
const orderRoutes = require("./routes");

const app = express();

app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(morgan("dev"));

app.get("/health", (req, res) => {
  res.json({ status: "ok", service: "order-service" });
});

app.use("/orders", orderRoutes);

// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  logger.error("Unhandled error in order-service", err);
  res.status(500).json({ message: "Internal server error" });
});

async function start() {
  await connectMongo();
  await connectRabbit();

  app.listen(port, () => {
    logger.info(`Order service listening on port ${port}`);
  });
}

start().catch((err) => {
  logger.error("Failed to start order service", err);
  process.exit(1);
});

