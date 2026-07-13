import express from "express";
import cors from "cors";
import morgan from "morgan";
import { env } from "./config/env";
import healthRoutes from "./routes/health.routes";
import authRoutes from "./routes/auth.routes";
import productRoutes from "./routes/product.routes";
import googleRoutes from "./routes/google.routes";
import stripeRoutes, { stripeWebhook } from "./routes/stripe.routes";
import { errorHandler, notFoundHandler } from "./middleware/error";

const app = express();

app.use(
  cors({
    origin: env.clientUrl,
    credentials: true,
  }),
);
app.use(morgan(env.nodeEnv === "production" ? "combined" : "dev"));

app.post(
  "/api/payments/webhook",
  express.raw({ type: "application/json" }),
  stripeWebhook,
);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get("/", (_req, res) => {
  res.json({
    name: "AgroSphere API",
    version: "1.0.0",
    status: "ok",
  });
});

app.use("/api", healthRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/auth", googleRoutes);
app.use("/api/products", productRoutes);
app.use("/api/payments", stripeRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

export default app;
