import { Router, Request, Response } from "express";
import { OAuth2Client } from "google-auth-library";
import { env } from "../config/env";
import { User } from "../models/User";
import { signToken } from "../utils/jwt";

const router = Router();
const googleClient = new OAuth2Client(env.googleClientId);

router.get("/google/url", (_req, res) => {
  if (!env.googleClientId) {
    return res.status(503).json({
      success: false,
      message: "Google OAuth is not configured yet.",
    });
  }

  const params = new URLSearchParams({
    client_id: env.googleClientId,
    redirect_uri: env.googleCallbackUrl,
    response_type: "code",
    scope: "openid email profile",
    access_type: "offline",
    prompt: "consent",
  });

  return res.json({
    success: true,
    data: {
      url: `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`,
    },
  });
});

router.post("/google", async (req: Request, res: Response) => {
  try {
    const { idToken } = req.body as { idToken?: string };

    if (!idToken) {
      return res.status(400).json({
        success: false,
        message: "Google ID token is required.",
      });
    }

    if (!env.googleClientId) {
      return res.status(503).json({
        success: false,
        message: "Google OAuth is not configured yet.",
      });
    }

    const ticket = await googleClient.verifyIdToken({
      idToken,
      audience: env.googleClientId,
    });
    const payload = ticket.getPayload();

    if (!payload?.email) {
      return res.status(401).json({
        success: false,
        message: "Unable to verify Google account.",
      });
    }

    let user = await User.findOne({ email: payload.email.toLowerCase() });

    if (!user) {
      user = await User.create({
        name: payload.name || payload.email.split("@")[0],
        email: payload.email.toLowerCase(),
        googleId: payload.sub,
        avatar: payload.picture,
        role: "user",
      });
    } else if (!user.googleId) {
      user.googleId = payload.sub;
      user.avatar = payload.picture || user.avatar;
      await user.save();
    }

    const token = signToken({ userId: user.id, role: user.role });

    return res.json({
      success: true,
      message: "Google login successful.",
      data: {
        token,
        user: {
          _id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
          avatar: user.avatar,
        },
      },
    });
  } catch {
    return res.status(401).json({
      success: false,
      message: "Google authentication failed.",
    });
  }
});

export default router;
