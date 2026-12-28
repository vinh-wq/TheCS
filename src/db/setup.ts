import { randomUUID } from 'node:crypto';
import { hashPassword } from 'better-auth/crypto';
import { eq } from 'drizzle-orm';
import type { PgliteDatabase } from 'drizzle-orm/pglite';
import * as schema from './schema.ts';

export type Db = PgliteDatabase<typeof schema>;

const TOPS = ['S', 'M', 'L', 'XL'];
const seed: { p: typeof schema.product.$inferInsert; sizes: string[]; stock: number; out?: string }[] = [
  { p: { slug: 'nocturne-hoodie', name: 'Nocturne Hoodie', category: 'sudaderas', priceCents: 8900, color: '#1f2430', backdrop: '#322b1e' }, sizes: TOPS, stock: 10 },
  { p: { slug: 'concrete-oversize-tee', name: 'Concrete Oversize Tee', category: 'camisetas', priceCents: 3900, color: '#9a9d9b', backdrop: '#23262c' }, sizes: TOPS, stock: 10 },
  { p: { slug: 'wide-leg-denim', name: 'Wide-Leg Denim', category: 'pantalones', priceCents: 9500, color: '#46658c', backdrop: '#2c2a26' }, sizes: ['28', '30', '32', '34'], stock: 10 },
  { p: { slug: 'coach-jacket-01', name: 'Coach Jacket 01', category: 'chaquetas', priceCents: 12900, color: '#0f3d2e', backdrop: '#322b1e' }, sizes: TOPS, stock: 3, out: 'XL' },
  { p: { slug: 'court-low-sneaker', name: 'Court Low Sneaker', category: 'tenis', priceCents: 14000, color: '#ffffff', backdrop: '#1b2430' }, sizes: ['41', '42', '43', '44'], stock: 10 },
  { p: { slug: 'wool-cap', name: 'Wool Cap', category: 'accesorios', priceCents: 3500, color: '#7d2b2b', backdrop: '#2c2a26' }, sizes: ['Única'], stock: 10 },
  { p: { slug: 'heavyweight-tee-bone', name: 'Heavyweight Tee Bone', category: 'camisetas', priceCents: 4200, color: '#efeadd', backdrop: '#1b2430' }, sizes: TOPS, stock: 10 },
  { p: { slug: 'cargo-track-pant', name: 'Cargo Track Pant', category: 'pantalones', priceCents: 8200, color: '#4c5238', backdrop: '#23262c' }, sizes: TOPS, stock: 10 },
];

/** Catálogo inicial y primera cuenta de administrador. Se puede ejecutar varias veces sin duplicar nada. */
export async function setup(db: Db) {
  const [anyProduct] = await db.select({ id: schema.product.id }).from(schema.product).limit(1);
  if (!anyProduct) {
    await db.transaction(async (tx) => {
      for (const s of seed) {
        const [row] = await tx.insert(schema.product).values(s.p).returning({ id: schema.product.id });
        await tx.insert(schema.variant).values(s.sizes.map((size) => ({ productId: row.id, size, stock: size === s.out ? 0 : s.stock })));
      }
    });
  }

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
