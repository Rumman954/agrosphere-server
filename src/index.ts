import app from "./app";
import { env } from "./config/env";

app.listen(env.port, () => {
  console.log(`AgroSphere server listening on http://localhost:${env.port}`);
});
