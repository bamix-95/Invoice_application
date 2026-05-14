import {
  registerService,
  loginService,
  refreshTokenService,
  logoutService,
  getMeService,
} from "../services/auth.service.js";
import asyncHandler from "../utils/asyncHandler.js";
import validate from "../utils/validate.js";
import { registerSchema, loginSchema } from "../validations/auth.schema.js";
import { setTokenCookies, clearTokenCookies } from "../utils/cookie.js";

export const registerController = asyncHandler(async (req, res) => {
  const data = validate(registerSchema, req.body);

  await registerService(data);

  res.status(201).json({
    success: true,
    message: "Account created successfully",
  });
});

export const loginController = asyncHandler(async (req, res) => {
  const data = validate(loginSchema, req.body);

  const { user, accessToken, refreshToken } = await loginService(data);

  setTokenCookies(res, accessToken, refreshToken);

  res.status(200).json({
    success: true,
    message: "Login successful",
    data: { user },
  });
});

export const refreshTokenController = asyncHandler(async (req, res) => {
  const incomingRefreshToken = req.cookies?.refreshToken;

  const { accessToken, refreshToken } =
    await refreshTokenService(incomingRefreshToken);

  setTokenCookies(res, accessToken, refreshToken);

  res.status(200).json({
    success: true,
    message: "Tokens refreshed successfully",
  });
});

export const logoutController = asyncHandler(async (req, res) => {
  const incomingRefreshToken = req.cookies?.refreshToken;

  await logoutService(incomingRefreshToken);

  clearTokenCookies(res);

  res.status(200).json({
    success: true,
    message: "Logged out successfully",
  });
});

export const getMeController = asyncHandler(async (req, res) => {
  const user = await getMeService(req.user._id);

  res.status(200).json({
    success: true,
    data: { user },
  });
});
