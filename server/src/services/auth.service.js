import User from "../models/user.model.js";
import AppError from "../utils/AppError.js";
import {
  generateAccessToken,
  generateRefreshToken,
  verifyRefreshToken,
} from "../utils/token.js";

export const registerService = async (body) => {
  const { name, email, password } = body;

  const existingUser = await User.findOne({ email });
  if (existingUser) {
    throw new AppError("Email already in use", 409);
  }

  await User.create({ name, email, password });
};

export const loginService = async ({ email, password }) => {
  const user = await User.findOne({ email }).select("+password +refreshToken");
  if (!user) {
    throw new AppError("Invalid email or password", 401);
  }

  const isPasswordValid = await user.comparePassword(password);
  if (!isPasswordValid) {
    throw new AppError("Invalid email or password", 401);
  }

  const accessToken = generateAccessToken(user._id);
  const refreshToken = generateRefreshToken(user._id);

  user.refreshToken = refreshToken;
  await user.save();

  user.password = undefined;
  user.refreshToken = undefined;

  return { user, accessToken, refreshToken };
};

export const refreshTokenService = async (incomingRefreshToken) => {
  if (!incomingRefreshToken) {
    throw new AppError("Refresh token missing.", 401);
  }

  const decoded = verifyRefreshToken(incomingRefreshToken);

  const user = await User.findById(decoded.id).select("+refreshToken");
  if (!user) {
    throw new AppError("User no longer exists.", 401);
  }

  if (user.refreshToken !== incomingRefreshToken) {
    user.refreshToken = null;
    await user.save();
    throw new AppError(
      "Refresh token reuse detected. Please log in again.",
      401,
    );
  }

  const newAccessToken = generateAccessToken(user._id);
  const newRefreshToken = generateRefreshToken(user._id);

  user.refreshToken = newRefreshToken;
  await user.save();

  return { accessToken: newAccessToken, refreshToken: newRefreshToken };
};

export const logoutService = async (incomingRefreshToken) => {
  if (!incomingRefreshToken) return;

  const user = await User.findOne({
    refreshToken: incomingRefreshToken,
  }).select("+refreshToken");
  if (!user) return;

  user.refreshToken = null;
  await user.save();
};

export const getMeService = async (userId) => {
  const user = await User.findById(userId);
  if (!user) {
    throw new AppError("User not found.", 404);
  }
  return user;
};
