import 'server-only';
import { mkdirSync } from 'node:fs';
import path from 'node:path';
import * as schema from './schema';
import { setup, type Db } from './setup';

async function connect(): Promise<Db> {
  const url = process.env.DATABASE_URL;
  if (url) {
    const { drizzle } = await import('drizzle-orm/postgres-js');
    const { default: postgres } = await import('postgres');
    return drizzle(postgres(url, { max: 5, prepare: false }), { schema }) as unknown as Db;
  }
  if (process.env.VERCEL) throw new Error('Falta DATABASE_URL: en Vercel hace falta una base de datos Postgres.');

  // Sin DATABASE_URL se usa un Postgres embebido que guarda los datos en .data/
  const { PGlite } = await import('@electric-sql/pglite');
  const { drizzle } = await import('drizzle-orm/pglite');
  const { migrate } = await import('drizzle-orm/pglite/migrator');
  const dir = path.join(process.cwd(), '.data');
  mkdirSync(dir, { recursive: true });
  const db = drizzle(new PGlite(path.join(dir, 'pg')), { schema });
  await migrate(db, { migrationsFolder: path.join(process.cwd(), 'drizzle') });
  await setup(db);
  return db;
}

const store = globalThis as unknown as { __db?: Promise<Db> };

export function getDb(): Promise<Db> {
  store.__db ??= connect().catch((e) => {
    store.__db = undefined;
    throw e;
  });
  return store.__db;
}

export * from './schema';
