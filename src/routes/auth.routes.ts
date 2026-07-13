import { Router } from "express";
import { login, register } from "../controllers/auth.controller";
import { requireAuth, type AuthenticatedRequest } from "../middleware/auth";
import { User } from "../models/User";

const router = Router();

router.post("/register", register);
router.post("/login", login);

router.get("/me", requireAuth, async (req: AuthenticatedRequest, res) => {
  const user = await User.findById(req.user?.userId).select("-password");
  if (!user) {
    return res.status(404).json({
      success: false,
      message: "User not found.",
    });
  }

  return res.json({
    success: true,
    data: { user },
  });
});

export default router;
