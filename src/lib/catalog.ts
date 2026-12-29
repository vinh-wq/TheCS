import 'server-only';
import { and, asc, desc, eq, ilike, sql } from 'drizzle-orm';
import { getDb, product, variant } from '@/db';

const stock = sql<number>`coalesce(sum(${variant.stock}), 0)`.mapWith(Number);

export async function listProducts({ category, q, all }: { category?: string; q?: string; all?: boolean } = {}) {
  const db = await getDb();
  return db
    .select({ product, stock })
    .from(product)
    .leftJoin(variant, eq(variant.productId, product.id))
    .where(and(
      all ? undefined : eq(product.active, true),
      category ? eq(product.category, category) : undefined,
      q ? ilike(product.name, `%${q.replace(/[\\%_]/g, '\\$&')}%`) : undefined,
    ))
    .groupBy(product.id)
    .orderBy(desc(product.active), asc(product.id));
}

export async function sizesOf(productId: number) {
  const db = await getDb();
  return db.select().from(variant).where(eq(variant.productId, productId)).orderBy(asc(variant.id));
}

export async function bySlug(slug: string) {
  const db = await getDb();
  const [p] = await db.select().from(product).where(and(eq(product.slug, slug), eq(product.active, true)));
  return p ? { ...p, sizes: await sizesOf(p.id) } : null;
}
