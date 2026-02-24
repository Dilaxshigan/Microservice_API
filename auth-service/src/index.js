const express = require("express");
require("express-async-errors");
const morgan = require("morgan");
const helmet = require("helmet");
const cors = require("cors");
const jwt = require("jsonwebtoken");
const { connectMongo } = require("./db");
const redis = require("./redis");
const { port, jwtSecret } = require("./config");
const logger = require("./logger");
const authRoutes = require("./routes");

const app = express();

app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(morgan("dev"));

// JWT verification middleware (used mainly by API Gateway, but handy here too)
app.use(async (req, res, next) => {
  const authHeader = req.headers.authorization || "";
  if (!authHeader.startsWith("Bearer ")) {
    return next();
  }

  const token = authHeader.slice(7);

  try {
    const blacklisted = await redis.get(`bl:${token}`);
    if (blacklisted) {
      return res.status(401).json({ message: "Token revoked" });
    }

    const payload = jwt.verify(token, jwtSecret);
    req.user = payload;
  } catch {
    // Ignore invalid token here; downstream routes can require auth explicitly
  }

  return next();
});

app.get("/health", (req, res) => {
  res.json({ status: "ok", service: "auth-service" });
});

app.use("/auth", authRoutes);

// Global error handler
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  logger.error("Unhandled error in auth-service", err);
  res.status(500).json({ message: "Internal server error" });
});

async function start() {
  await connectMongo();

  app.listen(port, () => {
    logger.info(`Auth service listening on port ${port}`);
  });
}

start().catch((err) => {
  logger.error("Failed to start auth service", err);
  process.exit(1);
});

