// Prepara la base de datos de producción: aplica migraciones, catálogo inicial y administrador.
import { drizzle } from 'drizzle-orm/postgres-js';
import { migrate } from 'drizzle-orm/postgres-js/migrator';
import postgres from 'postgres';
import * as schema from '../src/db/schema.ts';
import { setup, type Db } from '../src/db/setup.ts';

const url = process.env.DATABASE_URL;
if (!url) throw new Error('Falta DATABASE_URL');
const client = postgres(url, { max: 1, prepare: false });
const db = drizzle(client, { schema });
await migrate(db, { migrationsFolder: './drizzle' });
await setup(db as unknown as Db);
await client.end();
console.log('Base de datos lista');
