//lib/mongodb.ts
import mongoose from "mongoose";

/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-namespace */

const MONGODB_URI_one = process.env.MONGODB_URI_one as string;

interface MongooseCache {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
}

declare global {
  namespace NodeJS {
    interface Global {
      mongoose: MongooseCache;
    }
  }
}

if (!MONGODB_URI_one) {
  throw new Error("❌ Please define the MONGODB_URI environment variable in .env");
}

// Globala typer för att undvika compile errors i Next.js hot reload
const cached: MongooseCache = (global as any).mongoose ?? { conn: null, promise: null };
(global as any).mongoose = cached;

async function connectDB() {
  if (cached.conn) {
    return cached.conn;
  }

  if (!cached.promise) {
    cached.promise = mongoose.connect(MONGODB_URI_one, {
      bufferCommands: false,
    }).then((mongoose) => {
      return mongoose;
    });
  }

  cached.conn = await cached.promise;
  return cached.conn;
}

export default connectDB;