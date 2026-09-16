import mongoose from "mongoose";

let cached = global.mongoose;

if (!cached) {
  cached = global.mongoose = { conn: null, promise: null };
}

export async function connectDB() {
  if (cached.conn) return cached.conn;

  let uri = process.env.MONGODB_URI;

  if (!uri) {
    throw new Error("⛔ MONGODB_URI is missing in environment variables.");
  }

  // Trim whitespace and quotes if present
  uri = uri.trim().replace(/^["']|["']$/g, '');

  if (!uri.startsWith("mongodb://") && !uri.startsWith("mongodb+srv://")) {
    throw new Error(`⛔ MONGODB_URI has an invalid scheme. Expected connection string to start with 'mongodb://' or 'mongodb+srv://'.`);
  }

  if (!cached.promise) {
    const opts = {
      family: 4,
    };

    cached.promise = mongoose.connect(uri, opts).then((mongoose) => {
      return mongoose;
    }).catch((err) => {
      cached.promise = null;
      throw err;
    });
  }

  cached.conn = await cached.promise;
  return cached.conn;
}
