import express from "express";
import cors from "cors";
import morgan from "morgan";
import { env } from "./config/env";
import healthRoutes from "./routes/health.routes";

const app = express();

app.use(
  cors({
    origin: env.clientUrl,
    credentials: true,
  }),
);
app.use(morgan(env.nodeEnv === "production" ? "combined" : "dev"));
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

export default app;
