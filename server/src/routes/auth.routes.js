import { Router } from "express";
import {
  registerController,
  loginController,
  refreshTokenController,
  logoutController,
  getMeController,
} from "../controllers/auth.controller.js";
import authenticate from "../middleware/authenticate.js";

const router = Router();

router.post("/register", registerController);
router.post("/login", loginController);
router.post("/refresh", refreshTokenController);
router.post("/logout", logoutController);
router.get("/me", authenticate, getMeController);

export default router;
