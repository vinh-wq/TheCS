import 'server-only';
import { and, asc, desc, eq, getTableColumns, ilike, inArray, lte, or, sql } from 'drizzle-orm';
import { getDb, order, product, user, variant } from '@/db';
import type { Status } from './config';

const PAID: Status[] = ['pagado', 'preparando', 'enviado', 'entregado'];
const int = (q: ReturnType<typeof sql>) => q.mapWith(Number);
const like = (q: string) => `%${q.replace(/[\\%_]/g, '\\$&')}%`;

export async function summary() {
  const db = await getDb();
  const [sales] = await db.select({
    real: int(sql`coalesce(sum(${order.totalCents}) filter (where not ${order.paymentTest}), 0)`),
    test: int(sql`coalesce(sum(${order.totalCents}) filter (where ${order.paymentTest}), 0)`),
  }).from(order).where(and(inArray(order.status, PAID)));
  const [{ toShip }] = await db.select({ toShip: int(sql`count(*)`) }).from(order).where(inArray(order.status, ['pagado', 'preparando']));
  const [{ customers }] = await db.select({ customers: int(sql`count(*)`) }).from(user).where(eq(user.role, 'cliente'));
  const low = await db
    .select({ id: product.id, name: product.name, size: variant.size, stock: variant.stock })
    .from(variant)
    .innerJoin(product, eq(product.id, variant.productId))
    .where(and(eq(product.active, true), lte(variant.stock, 3)))
    .orderBy(asc(variant.stock), asc(product.name))
    .limit(12);
  return { ...sales, toShip, customers, low };
}

export async function listOrders({ status, userId, limit = 200 }: { status?: Status; userId?: string; limit?: number } = {}) {
  const db = await getDb();
  return db
    .select({ ...getTableColumns(order), customer: user.name })
    .from(order)
    .innerJoin(user, eq(user.id, order.userId))
    .where(and(status ? eq(order.status, status) : undefined, userId ? eq(order.userId, userId) : undefined))
    .orderBy(desc(order.createdAt))
    .limit(limit);
}

export async function listUsers(q = '') {
  const db = await getDb();
  return db
    .select({
      id: user.id, name: user.name, email: user.email, role: user.role, blocked: user.blocked, createdAt: user.createdAt,
      orders: int(sql`count(${order.id})`),
    })
    .from(user)
    .leftJoin(order, eq(order.userId, user.id))
    .where(q ? or(ilike(user.name, like(q)), ilike(user.email, like(q))) : undefined)
    .groupBy(user.id)
    .orderBy(desc(user.createdAt))
    .limit(200);
}

export async function findUser(id: string) {
  const db = await getDb();
  const [u] = await db.select().from(user).where(eq(user.id, id));
  return u ?? null;
}

export async function findProduct(id: number) {
  const db = await getDb();
  const [p] = await db.select().from(product).where(eq(product.id, id));
  return p ?? null;
}
