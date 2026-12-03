import mongoose, { Mongoose } from "mongoose";

interface MongooseCache {
  conn: Mongoose | null;
  promise: Promise<Mongoose> | null;
}

declare global {
  var mongooseCache: MongooseCache | undefined;
}

const cached: MongooseCache = global.mongooseCache ?? {
  conn: null,
  promise: null,
};

if (!global.mongooseCache) {
  global.mongooseCache = cached;
}

export const inMemoryStore = {
  rfqCases: new Map<string, Record<string, unknown>>(),
  purchaseOrders: new Map<string, Record<string, unknown>>(),
  skus: new Map<string, Record<string, unknown>>(),
};

export async function dbConnect(): Promise<Mongoose | null> {
  const mongoUri = process.env.MONGODB_URI;
  if (!mongoUri) {
    return null;
  }

  if (cached.conn) {
    return cached.conn;
  }

  if (!cached.promise) {
    cached.promise = mongoose
      .connect(mongoUri, {
        dbName: "inferathon_quotes",
        bufferCommands: false,
      })
      .then((m) => m);
  }

  try {
    cached.conn = await cached.promise;
    return cached.conn;
  } catch (error) {
    cached.promise = null;
    console.warn("MongoDB connection failed, using in-memory fallback:", error);
    return null;
  }
}
