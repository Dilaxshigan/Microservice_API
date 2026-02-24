const mongoose = require("mongoose");
const { mongoUri } = require("./config");
const logger = require("./logger");

async function connectMongo() {
  try {
    await mongoose.connect(mongoUri);
    logger.info(`Product service connected to MongoDB at ${mongoUri}`);
  } catch (err) {
    logger.error("Failed to connect to MongoDB (product-service)", err);
    process.exit(1);
  }
}

module.exports = {
  connectMongo
};

