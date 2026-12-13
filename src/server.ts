import "dotenv/config";
import app from "./app.js";

import { connectToMongoDB } from "./config/db.js";

// তোমার existing app import থাকবে

async function startServer() {
  try {
    await connectToMongoDB();

    app.listen(5000, () => {
      console.log("Server running on port 5000");
    });
  } catch (error) {
    console.error("Server startup failed:", error);
    process.exit(1);
  }
}

startServer();