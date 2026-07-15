import mongoose from "mongoose";

declare global { var __aruaRentalMongoose: { connection: typeof mongoose | null; promise: Promise<typeof mongoose> | null } | undefined; }

const cached = global.__aruaRentalMongoose ?? { connection: null, promise: null };
global.__aruaRentalMongoose = cached;

export async function connectDatabase() {
  if (cached.connection) return cached.connection;
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error("MONGODB_URI is not configured.");
  cached.promise ??= mongoose.connect(uri, { bufferCommands: false, serverSelectionTimeoutMS: 8000 });
  try { cached.connection = await cached.promise; return cached.connection; }
  catch (error) { cached.promise = null; throw error; }
}

export function databaseState() { return mongoose.connection.readyState; }
