
import { drizzle } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';
import * as schema from './schema.js';

// Connection pooling setup
export const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

// Drizzle database client instance
export const db = drizzle(pool, { schema });

