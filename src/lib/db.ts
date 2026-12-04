import dns from 'node:dns';
import mongoose from 'mongoose';

interface MongooseCache {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
}

declare global {
  // eslint-disable-next-line no-var
  var mongooseCache: MongooseCache | undefined;
}

const cached: MongooseCache = globalThis.mongooseCache ?? {
  conn: null,
  promise: null,
};

if (!globalThis.mongooseCache) {
  globalThis.mongooseCache = cached;
}

async function connectWithDnsFallback(uri: string): Promise<typeof mongoose> {
  try {
    return await mongoose.connect(uri, { bufferCommands: false });
  } catch (err) {
    const code = (err as { code?: string; syscall?: string })?.code;
    const syscall = (err as { code?: string; syscall?: string })?.syscall;
    if (syscall === 'querySrv' && (code === 'ECONNREFUSED' || code === 'ETIMEOUT')) {
      dns.setServers(['8.8.8.8', '1.1.1.1']);
      return await mongoose.connect(uri, { bufferCommands: false });
    }
    throw err;
  }
}

export async function connectToDatabase(): Promise<typeof mongoose> {
  if (cached.conn) {
    return cached.conn;
  }

  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error('MONGODB_URI environment variable is not configured.');
  }

  if (!cached.promise) {
    cached.promise = connectWithDnsFallback(uri);
  }

  try {
    cached.conn = await cached.promise;
  } catch (error) {
    cached.promise = null;
    throw error;
  }

  return cached.conn;
}
