import mongoose from "mongoose";
import logger from "./logger.config.js";
import { Env } from "./env.config.js";

const connectDatabase = async () => {
  try {
    const conn = await mongoose.connect(Env.MONGODB_URI);
    logger.info(`MongoDB connected: ${conn.connection.host}`);

    mongoose.connection.on("disconnected", () => {
      logger.warn("MongoDB disconnected");
    });

    mongoose.connection.on("reconnected", () => {
      logger.info("MongoDB reconnected");
    });

    mongoose.connection.on("error", (err) => {
      logger.error(`MongoDB connection error: ${err.message}`);
    });
  } catch (error) {
    logger.error(`MongoDB connection failed: ${error.message}`);
    process.exit(1);
  }
};

export default connectDatabase;
