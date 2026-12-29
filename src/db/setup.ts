import { randomUUID } from 'node:crypto';
import { hashPassword } from 'better-auth/crypto';
import { eq } from 'drizzle-orm';
import type { PgliteDatabase } from 'drizzle-orm/pglite';
import * as schema from './schema.ts';

export type Db = PgliteDatabase<typeof schema>;

/** Primera cuenta de administrador. Se puede ejecutar varias veces sin duplicar nada. El catálogo beta llega con la migración 0002. */
export async function setup(db: Db) {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  if (!email || !password) return;
  const [admin] = await db.select({ id: schema.user.id }).from(schema.user).where(eq(schema.user.role, 'admin')).limit(1);
  if (admin) return;
  if (password.length < 10) throw new Error('ADMIN_PASSWORD debe tener al menos 10 caracteres');
  const [taken] = await db.select({ id: schema.user.id }).from(schema.user).where(eq(schema.user.email, email));
  if (taken) throw new Error('ADMIN_EMAIL ya pertenece a una cuenta de cliente. Usa otro correo.');
  const userId = randomUUID();
  const hash = await hashPassword(password);
  await db.transaction(async (tx) => {
    await tx.insert(schema.user).values({ id: userId, name: 'Administrador', email, role: 'admin' });
    await tx.insert(schema.account).values({ id: randomUUID(), accountId: userId, providerId: 'credential', userId, password: hash });
  });
}
