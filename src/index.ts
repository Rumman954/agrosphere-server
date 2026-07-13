import app from "./app";
import { connectDB } from "./config/db";
import { env } from "./config/env";

async function bootstrap() {
  await connectDB();
  app.listen(env.port, () => {
    console.log(`AgroSphere server listening on http://localhost:${env.port}`);
  });
}

bootstrap().catch((error) => {
  console.error("Failed to start AgroSphere server:", error);
  process.exit(1);
});
