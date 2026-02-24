require("dotenv").config?.();

module.exports = {
  port: process.env.PORT || 4002,
  mongoUri: process.env.MONGODB_URI || "mongodb://localhost:27017/product_db"
};

