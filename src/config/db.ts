import { MongoClient, Db } from 'mongodb';

let client: MongoClient | null = null;
let db: Db | null = null;

export async function getDB(): Promise<Db> {
  if (db) {
    return db;
  }

  const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017';
  const dbName = process.env.MONGODB_DB_NAME || 'lease-assistant';

  if (!client) {
    client = new MongoClient(mongoUri);
    await client.connect();
  }

  db = client.db(dbName);
  return db;
}

