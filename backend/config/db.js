const mongoose = require("mongoose");
const path = require("path");
const fs = require("fs");

let memoryServer = null;

/**
 * Connects to MongoDB.
 * - Uses MONGODB_URI when provided (MongoDB Atlas / local mongod).
 * - In development, falls back to an embedded MongoDB so the app runs out of the box.
 *   Data is persisted inside backend/.mongo-data.
 */
const connectDB = async () => {
  mongoose.set("strictQuery", true);

  let uri = (process.env.MONGODB_URI || "").trim();

  if (!uri) {
    if (process.env.NODE_ENV === "production") {
      throw new Error("MONGODB_URI is required in production. Add your MongoDB Atlas connection string.");
    }

    const { MongoMemoryServer } = require("mongodb-memory-server");
    const dataDir = path.join(__dirname, "..", ".mongo-data");
    fs.mkdirSync(dataDir, { recursive: true });

    console.log("No MONGODB_URI found - starting local embedded MongoDB...");
    memoryServer = await MongoMemoryServer.create({
      instance: {
        dbPath: dataDir,
        storageEngine: "wiredTiger",
      },
    });
    uri = memoryServer.getUri("playnest");
    console.log("Embedded MongoDB ready. Data directory: backend/.mongo-data");
  }

  const conn = await mongoose.connect(uri, {
    serverSelectionTimeoutMS: 15000,
  });

  console.log(`MongoDB connected: ${conn.connection.host}${conn.connection.name ? `/${conn.connection.name}` : ""}`);
  return conn;
};

const disconnectDB = async () => {
  await mongoose.connection.close();
  if (memoryServer) await memoryServer.stop();
};

module.exports = { connectDB, disconnectDB };
