import jwt from "jsonwebtoken";
import { Env } from "../config/env.config.js";

export const generateAccessToken = (userId) => {
  return jwt.sign({ id: userId }, Env.ACCESS_TOKEN_SECRET, {
    expiresIn: Env.ACCESS_TOKEN_EXPIRES,
  });
};

export const generateRefreshToken = (userId) => {
  return jwt.sign({ id: userId }, Env.REFRESH_TOKEN_SECRET, {
    expiresIn: Env.REFRESH_TOKEN_EXPIRES,
  });
};

export const verifyAccessToken = (token) => {
  return jwt.verify(token, Env.ACCESS_TOKEN_SECRET);
};

export const verifyRefreshToken = (token) => {
  return jwt.verify(token, Env.REFRESH_TOKEN_SECRET);
};
