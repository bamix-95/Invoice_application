import logger from "../config/logger.config.js";
import AppError from "../utils/AppError.js";
import { Env } from "../config/env.config.js";

const handleCastError = (err) =>
  new AppError(`Invalid ${err.path}: ${err.value}`, 400);

const handleDuplicateKeyError = (err) => {
  const field = Object.keys(err.keyValue)[0];
  const value = err.keyValue[field];
  return new AppError(`"${value}" already exists for field "${field}"`, 409);
};

const handleValidationError = (err) => {
  const errors = Object.values(err.errors).map((e) => e.message);
  return new AppError("Validation failed", 422, errors);
};

const handleJWTError = () =>
  new AppError("Invalid token. Please log in again.", 401);

const handleJWTExpiredError = () =>
  new AppError("Your token has expired. Please log in again.", 401);

const sendError = (err, req, res) => {
  const response = {
    success: false,
    statusCode: err.statusCode,
    timestamp: err.timestamp || new Date().toISOString(),
    message: err.message,
    path: req.originalUrl,
    ...(err.errors && { errors: err.errors }),
  };

  if (Env.NODE_ENV === "development") {
    response.stack = err.stack;
  }

  return res.status(err.statusCode).json(response);
};

const errorHandler = (err, req, res, next) => {
  let error = err;

  logger.error(`${err.message} — ${req.method} ${req.originalUrl}`, {
    stack: err.stack,
    statusCode: err.statusCode,
  });

  if (err.name === "CastError") error = handleCastError(err);
  if (err.code === 11000) error = handleDuplicateKeyError(err);
  if (err.name === "ValidationError") error = handleValidationError(err);
  if (err.name === "JsonWebTokenError") error = handleJWTError();
  if (err.name === "TokenExpiredError") error = handleJWTExpiredError();

  if (!error.isOperational) {
    logger.error("UNEXPECTED ERROR — non-operational", { stack: err.stack });
    return res.status(500).json({
      success: false,
      statusCode: 500,
      timestamp: new Date().toISOString(),
      message:
        Env.NODE_ENV === "production"
          ? "Something went wrong. Please try again later."
          : err.message,
      path: req.originalUrl,
    });
  }

  sendError(error, req, res);
};

export default errorHandler;
