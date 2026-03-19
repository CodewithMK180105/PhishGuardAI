import { MongoClient, type MongoClientOptions } from "mongodb";

const uri = (process.env.MONGODB_URI || process.env.MONGO_URI) as string;
const options: MongoClientOptions = {};

let clientPromise: Promise<MongoClient>;

if (!uri) {
  // During build time, if the URI is missing, we provide a rejected promise.
  // This allows the build to complete without crashing, but will fail at runtime if needed.
  clientPromise = Promise.reject(new Error('Missing environment variable: "MONGODB_URI" or "MONGO_URI"'));
} else {
  if (process.env.NODE_ENV === "development") {
    const globalWithMongo = global as typeof globalThis & {
      _mongoClientPromise?: Promise<MongoClient>;
    };

    if (!globalWithMongo._mongoClientPromise) {
      const client = new MongoClient(uri, options);
      globalWithMongo._mongoClientPromise = client.connect();
    }
    clientPromise = globalWithMongo._mongoClientPromise;
  } else {
    const client = new MongoClient(uri, options);
    clientPromise = client.connect();
  }
}

export default clientPromise;
