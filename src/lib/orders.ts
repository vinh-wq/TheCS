import 'server-only';
import { randomInt } from 'node:crypto';
import { and, desc, eq, gte, sql } from 'drizzle-orm';
import { getDb, order, orderItem, product, variant } from '@/db';
import type { Db } from '@/db/setup';
import type { PaymentMethod, Status } from './config';

export class ShopError extends Error {}

type Tx = Parameters<Parameters<Db['transaction']>[0]>[0];
export type Shipping = { name: string; phone: string; department: string; municipality: string; address: string; notes: string };

// Sin 0/O ni 1/I para que se pueda dictar por teléfono
const ABC = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
const newCode = () => 'TCS-' + Array.from({ length: 8 }, () => ABC[randomInt(ABC.length)]).join('');

/** Crea el pedido y descuenta existencias en una sola transacción: o entra todo o no entra nada. */
export async function createOrder(userId: string, lines: [number, number][], ship: Shipping) {
  const db = await getDb();
  return db.transaction(async (tx) => {
    const items: { variantId: number; name: string; size: string; unitCents: number; qty: number }[] = [];
    // Orden fijo para que dos compras simultáneas no se bloqueen entre sí
    for (const [variantId, qty] of [...lines].sort((a, b) => a[0] - b[0])) {
      const [row] = await tx
        .select({ name: product.name, active: product.active, unitCents: product.priceCents, size: variant.size })
        .from(variant)
        .innerJoin(product, eq(product.id, variant.productId))
        .where(eq(variant.id, variantId));
      if (!row?.active) throw new ShopError('Una prenda de tu carrito ya no está a la venta. Revisa el carrito.');
      const taken = await tx
        .update(variant)
        .set({ stock: sql`${variant.stock} - ${qty}` })
        .where(and(eq(variant.id, variantId), gte(variant.stock, qty)))
        .returning({ id: variant.id });
      if (!taken.length) throw new ShopError(`No quedan suficientes unidades de ${row.name}, talla ${row.size}. Ajusta tu carrito.`);
      items.push({ variantId, name: row.name, size: row.size, unitCents: row.unitCents, qty });
    }
    if (!items.length) throw new ShopError('Tu carrito está vacío.');
    const totalCents = items.reduce((n, i) => n + i.unitCents * i.qty, 0);
    const [created] = await tx.insert(order).values({ code: newCode(), userId, ...ship, totalCents }).returning();
    await tx.insert(orderItem).values(items.map((i) => ({ ...i, orderId: created.id })));
    return created;
  });
}

async function restock(tx: Tx, orderId: number) {
  const items = await tx.select().from(orderItem).where(eq(orderItem.orderId, orderId));
  for (const i of items) {
    if (i.variantId) await tx.update(variant).set({ stock: sql`${variant.stock} + ${i.qty}` }).where(eq(variant.id, i.variantId));
  }
}

/** Cambia de estado solo si el pedido sigue en `from`; al cancelar devuelve las unidades. */
export async function moveOrder(code: string, from: Status, to: Status, userId?: string) {
  if (from === 'cancelado') throw new ShopError('Un pedido cancelado no se puede reabrir.');
  const db = await getDb();
  await db.transaction(async (tx) => {
    const [moved] = await tx
      .update(order)
      .set({ status: to })
      .where(and(eq(order.code, code), eq(order.status, from), userId ? eq(order.userId, userId) : undefined))
      .returning({ id: order.id });
    if (!moved) throw new ShopError('El pedido ha cambiado mientras tanto. Recarga la página.');
    if (to === 'cancelado') await restock(tx, moved.id);
  });
}

/**
 * MODO BETA: aprueba el pago sin cobrar nada.
 * Al activar Wompi, esto lo sustituye el webhook, que es quien confirma el dinero.
 */
export async function approveTestPayment(code: string, userId: string, method: PaymentMethod) {
  const db = await getDb();
  const [paid] = await db
    .update(order)
    .set({ status: 'pagado', paymentMethod: method, paymentTest: true, paidAt: new Date() })
    .where(and(eq(order.code, code), eq(order.userId, userId), eq(order.status, 'pendiente')))
    .returning({ id: order.id });
  if (!paid) throw new ShopError('Este pedido ya no está pendiente de pago.');
}

export async function findOrder(code: string, userId?: string) {
  const db = await getDb();
  const [o] = await db.select().from(order).where(and(eq(order.code, code), userId ? eq(order.userId, userId) : undefined));
  if (!o) return null;
  return { ...o, items: await db.select().from(orderItem).where(eq(orderItem.orderId, o.id)).orderBy(orderItem.id) };
}

export async function ordersOf(userId: string) {
  const db = await getDb();
  return db.select().from(order).where(eq(order.userId, userId)).orderBy(desc(order.createdAt));
}
