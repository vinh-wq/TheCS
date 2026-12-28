import 'server-only';
import { and, eq, inArray } from 'drizzle-orm';
import { cookies } from 'next/headers';
import { getDb, product, variant } from '@/db';

const NAME = 'tcs_carrito';
export const MAX_QTY = 10;
type Line = [variantId: number, qty: number];

export async function readCart(): Promise<Line[]> {
  try {
    const raw: unknown = JSON.parse((await cookies()).get(NAME)?.value ?? '[]');
    if (!Array.isArray(raw)) return [];
    const seen = new Set<number>();
    return raw
      .filter((l): l is Line => {
        if (!Array.isArray(l) || !Number.isInteger(l[0]) || !Number.isInteger(l[1])) return false;
        if (l[0] < 1 || l[0] > 2147483647 || l[1] < 1 || l[1] > MAX_QTY || seen.has(l[0])) return false;
        seen.add(l[0]);
        return true;
      })
      .slice(0, 40);
  } catch {
    return [];
  }
}

export async function writeCart(lines: Line[]) {
  const jar = await cookies();
  if (!lines.length) {
    jar.delete(NAME);
    return;
  }
  jar.set(NAME, JSON.stringify(lines), {
    httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production', path: '/', maxAge: 60 * 60 * 24 * 30,
  });
}

/** Carrito con nombres, precios y existencias leídos siempre de la base de datos. */
export async function cartDetails() {
  const lines = await readCart();
  if (!lines.length) return { items: [], totalCents: 0 };
  const db = await getDb();
  const rows = await db
    .select({ variant, product })
    .from(variant)
    .innerJoin(product, eq(product.id, variant.productId))
    .where(and(inArray(variant.id, lines.map((l) => l[0])), eq(product.active, true)));
  const items = lines.flatMap(([id, qty]) => {
    const row = rows.find((r) => r.variant.id === id);
    return row ? [{ ...row, qty }] : [];
  });
  return { items, totalCents: items.reduce((n, i) => n + i.qty * i.product.priceCents, 0) };
}
