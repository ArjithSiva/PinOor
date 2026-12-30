import { MongoClient, type Collection, type Db } from 'mongodb';
import { env } from '../env.js';
import type { ComplaintDoc } from '../types.js';

interface GlobalMongoCache {
  __pinoorMongoPromise?: Promise<MongoClient>;
  __pinoorIndexesReady?: Promise<void>;
}

const globalCache = globalThis as unknown as GlobalMongoCache;

/**
 * Serverless-safe MongoDB connection helper.
 * Caches the MongoClient promise on globalThis so Vercel Functions reuse
 * connections across warm invocations without exhausting Atlas M0 limits.
 */
export async function getMongoClient(): Promise<MongoClient> {
  if (!env.mongoUri) {
    throw new Error('MONGODB_URI is not configured');
  }
  if (!globalCache.__pinoorMongoPromise) {
    const client = new MongoClient(env.mongoUri, {
      maxPoolSize: 5,
      minPoolSize: 0,
      serverSelectionTimeoutMS: 8000,
      connectTimeoutMS: 8000
    });
    globalCache.__pinoorMongoPromise = client.connect().catch((err) => {
      globalCache.__pinoorMongoPromise = undefined;
      throw err;
    });
  }
  return globalCache.__pinoorMongoPromise;
}

export async function getDb(): Promise<Db> {
  const client = await getMongoClient();
  const db = client.db(env.mongoDbName);
  if (!globalCache.__pinoorIndexesReady) {
    globalCache.__pinoorIndexesReady = ensureIndexes(db).catch((err) => {
      globalCache.__pinoorIndexesReady = undefined;
      throw err;
    });
  }
  await globalCache.__pinoorIndexesReady;
  return db;
}

async function ensureIndexes(db: Db): Promise<void> {
  const complaints = db.collection<ComplaintDoc>('complaints');
  await Promise.all([
    complaints.createIndex({ id: 1 }, { unique: true, name: 'idx_id_unique' }),
    complaints.createIndex({ location: '2dsphere' }, { name: 'idx_location_2dsphere' }),
    complaints.createIndex({ wardId: 1, status: 1, createdAt: -1 }, { name: 'idx_ward_status_created' }),
    complaints.createIndex({ status: 1 }, { name: 'idx_status' }),
    complaints.createIndex({ createdAt: -1 }, { name: 'idx_created_at' }),
    complaints.createIndex({ resolvedAt: -1 }, { name: 'idx_resolved_at', sparse: true }),
    complaints.createIndex(
      { clientRequestId: 1 },
      { unique: true, sparse: true, name: 'idx_client_request_id_unique_sparse' }
    )
  ]);
}

export async function getComplaintsCollection(): Promise<Collection<ComplaintDoc>> {
  const db = await getDb();
  return db.collection<ComplaintDoc>('complaints');
}
