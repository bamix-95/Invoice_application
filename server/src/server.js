import express from "express";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import { Env } from "./config/env.config.js";
import logger from "./config/logger.config.js";
import morganMiddleware from "./config/morgan.config.js";
import connectDatabase from "./config/db.config.js";
import notFound from "./middleware/notFound.js";
import errorHandler from "./middleware/errorHandler.js";
import authRoutes from "./routes/auth.routes.js";
import invoiceRoutes from "./routes/invoice.routes.js";
import clientRoutes from "./routes/client.routes.js";
import overdueInvoiceJob from "./jobs/overdueInvoice.job.js";

const app = express();

app.use(helmet());

app.use(
  cors({
    origin: Env.CLIENT_URL,
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
  }),
);

app.use(cookieParser());

app.use(express.json({ limit: "10kb" }));
app.use(express.urlencoded({ extended: true, limit: "10kb" }));

app.use(morganMiddleware);

app.get("/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Server is healthy",
    environment: Env.NODE_ENV,
    timestamp: new Date().toISOString(),
  });
});

app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/invoices", invoiceRoutes);
app.use("/api/v1/clients", clientRoutes);

overdueInvoiceJob();

app.use(notFound);
app.use(errorHandler);

const startServer = async () => {
  await connectDatabase();

  const server = app.listen(Env.PORT, () => {
    logger.info(`Server running in ${Env.NODE_ENV} mode on port ${Env.PORT}`);
    logger.info(`Health check: ${Env.BASE_URL}/health`);
  });

  const shutdown = (signal) => {
    logger.warn(`${signal} received — shutting down gracefully`);
    server.close(() => {
      logger.info("Server closed");
      process.exit(0);
    });
  };

  process.on("SIGTERM", () => shutdown("SIGTERM"));
  process.on("SIGINT", () => shutdown("SIGINT"));

  process.on("unhandledRejection", (err) => {
    logger.error(`Unhandled Rejection: ${err.message}`);
    server.close(() => process.exit(1));
  });

  process.on("uncaughtException", (err) => {
    logger.error(`Uncaught Exception: ${err.message}`);
    process.exit(1);
  });
};

startServer();
