import mongoose from "mongoose";
import { config } from "./env";

export const connectDB = async (): Promise<void> => {
  try {
    // Race the connection against a timeout so DNS hangs don't block startup
    const connectionPromise = mongoose.connect(config.mongodbUri, {
      serverSelectionTimeoutMS: 5000,
      connectTimeoutMS: 5000,
      socketTimeoutMS: 5000,
    });

    const timeoutPromise = new Promise<never>((_, reject) =>
      setTimeout(() => reject(new Error('MongoDB connection timed out')), 6000)
    );

    const conn = await Promise.race([connectionPromise, timeoutPromise]);
    console.log(`[Database] MongoDB connected: ${(conn as any).connection.host}`);
  } catch (error) {
    console.error("[Database] MongoDB connection failed:", (error as Error).message);
    console.warn("[Database] App will run with local SQLite only.");
  }
};
