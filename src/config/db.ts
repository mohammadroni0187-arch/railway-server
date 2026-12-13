
import { MongoClient } from "mongodb";
import "dotenv/config";

const uri = process.env.MONGODB_URI;

if (!uri) {
  throw new Error("MONGODB_URI is missing in .env");
}

const client = new MongoClient(uri);

export async function connectToMongoDB() {
  try {
    await client.connect();

    // Connection সত্যিই কাজ করছে কি না পরীক্ষা
    await client.db("admin").command({ ping: 1 });

    console.log("MongoDB connected successfully!");

    return client;
  } catch (error) {
    console.error("MongoDB connection failed:", error);
    throw error;
  }
}

export async function disconnectFromMongoDB() {
  await client.close();
  console.log("MongoDB disconnected.");
}
