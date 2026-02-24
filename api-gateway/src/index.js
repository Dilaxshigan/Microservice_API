const express = require("express");
const { createProxyMiddleware } = require("http-proxy-middleware");
const rateLimit = require("express-rate-limit");
const helmet = require("helmet");
const cors = require("cors");
const morgan = require("morgan");
const {
  port,
  authServiceUrl,
  productServiceUrl,
  orderServiceUrl,
  notificationServiceUrl
} = require("./config");
const logger = require("./logger");
const { authOptional, authRequired } = require("./authMiddleware");

const app = express();

app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(morgan("dev"));

const limiter = rateLimit({
  windowMs: 60 * 1000,
  max: 100,
  standardHeaders: true,
  legacyHeaders: false
});
app.use(limiter);

app.get("/health", (req, res) => {
  res.json({ status: "ok", service: "api-gateway" });
});

app.use(
  "/auth",
  createProxyMiddleware({
    target: authServiceUrl,
    changeOrigin: true,
    pathRewrite: { "^/auth": "/auth" }
  })
);

app.use(
  "/products",
  authOptional,
  createProxyMiddleware({
    target: productServiceUrl,
    changeOrigin: true,
    pathRewrite: { "^/products": "/products" }
  })
);

app.use(
  "/orders",
  authRequired,
  createProxyMiddleware({
    target: orderServiceUrl,
    changeOrigin: true,
    pathRewrite: { "^/orders": "/orders" }
  })
);

app.use(
  "/notifications",
  authRequired,
  createProxyMiddleware({
    target: notificationServiceUrl,
    changeOrigin: true,
    pathRewrite: { "^/notifications": "/" }
  })
);

app.use((err, req, res, next) => {
  logger.error("Unhandled error in api-gateway", err);
  res.status(500).json({ message: "Internal server error" });
});

app.listen(port, () => {
  logger.info(`API Gateway listening on port ${port}`);
});

