import express from "express";
import cors from "cors";
import morgan from "morgan";
import { env } from "./config/env";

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

export default app;
