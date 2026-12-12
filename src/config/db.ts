
import { MongoClient, Db } from "mongodb";

const uri = process.env.MONGODB_URI;
const dbName = process.env.DATABASE_NAME;

if (!uri) {
  throw new Error("MONGODB_URI is missing");
}

if (!dbName) {
  throw new Error("DATABASE_NAME is missing");
}

const client = new MongoClient(uri);

let database: Db;

export async function connectDB(): Promise<Db> {
  if (database) {
    return database;
  }

  await client.connect();

  database = client.db(dbName);

  console.log("MongoDB connected successfully");

  return database;
}
