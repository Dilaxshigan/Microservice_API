require("dotenv").config?.();

module.exports = {
  port: process.env.PORT || 8080,
  authServiceUrl:
    process.env.AUTH_SERVICE_URL || "http://localhost:4001",
  productServiceUrl:
    process.env.PRODUCT_SERVICE_URL || "http://localhost:4002",
  orderServiceUrl:
    process.env.ORDER_SERVICE_URL || "http://localhost:4003",
  notificationServiceUrl:
    process.env.NOTIFICATION_SERVICE_URL || "http://localhost:4004",
  jwtSecret: process.env.JWT_SECRET || "change_me_in_prod"
};

