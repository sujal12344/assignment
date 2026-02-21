import "dotenv/config";

import { prisma } from "./config/prisma.js";
import app from "./app.js";

const PORT = process.env.PORT || 5000;

// ─── Start Server (local dev only) ────────────────────────────────────────────
const startServer = async () => {
  try {
    await prisma.$connect();
    console.log("✅ Database connected");
    app.listen(PORT, () => {
      console.log(`🚀 Server running on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error("❌ Failed to start server:", error);
    process.exit(1);
  }
};

startServer();

// Graceful shutdown
process.on("SIGINT", async () => {
  await prisma.$disconnect();
  console.log("\n👋 Server shut down gracefully");
  process.exit(0);
});
