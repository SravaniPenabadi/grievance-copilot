import dns from "node:dns";
import mongoose from "mongoose";
import { env } from "./env.js";

// Some networks block SRV lookups on the default resolver; use public DNS.
dns.setServers(["8.8.8.8", "1.1.1.1"]);

export async function connectDB() {
  mongoose.set("strictQuery", true);

  try {
    await mongoose.connect(env.mongoUri, { serverSelectionTimeoutMS: 10000 });
    console.log(`MongoDB connected: ${mongoose.connection.host}`);
  } catch (err) {
    console.error("MongoDB connection failed:", err.message);
    process.exit(1);
  }
}

export async function disconnectDB() {
  await mongoose.connection.close();
}