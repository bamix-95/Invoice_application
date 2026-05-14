import morgan from "morgan";
import logger from "./logger.config.js";

const stream = {
  write: (message) => logger.http(message.trim()),
};

const skip = () => {
  return process.env.NODE_ENV === "test";
};

const morganMiddleware = morgan(
  ":method :url :status :res[content-length] - :response-time ms",
  { stream, skip },
);

export default morganMiddleware;
