import { App } from "./app";
import { env } from "./config/env";
import { dbConnection } from "./database/dataPool";

const startServer = async () => {
  try {
    await dbConnection();
    const app = new App();
    app.listen(env.PORT);
  } catch (error) {
    console.error("Failed to start server:", error);
    process.exit(1);
  }
};
startServer();
