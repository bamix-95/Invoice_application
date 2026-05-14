import asyncHandler from "../utils/asyncHandler.js";
import AppError from "../utils/AppError.js";
import { verifyAccessToken } from "../utils/token.js";
import User from "../models/user.model.js";

const authenticate = asyncHandler(async (req, res, next) => {
  const token = req.cookies?.accessToken;

  if (!token) {
    throw new AppError("Access denied. Please log in.", 401);
  }

  const decoded = verifyAccessToken(token);

  const user = await User.findById(decoded.id);
  if (!user) {
    throw new AppError("User no longer exists.", 401);
  }
  req.user = user;
  next();
});

export default authenticate;
