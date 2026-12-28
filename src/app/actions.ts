'use server';

import { eq } from 'drizzle-orm';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { z } from 'zod';
import { getDb, product, user, variant } from '@/db';
import { requireUser } from '@/lib/auth';
import { MAX_QTY, readCart, writeCart } from '@/lib/cart';
import { DEPARTMENTS, PAYMENT_METHODS, type PaymentMethod } from '@/lib/config';
import { approveTestPayment, createOrder, moveOrder, ShopError } from '@/lib/orders';

export type FormState = { error?: string; ok?: string };

const fail = (e: unknown): FormState => {
  if (e instanceof ShopError) return { error: e.message };
  throw e;
};

/* ---------- Carrito ---------- */
export async function addToCart(_: FormState, form: FormData): Promise<FormState> {
  const id = Number(form.get('variant'));
  if (!Number.isInteger(id) || id < 1 || id > 2147483647) return { error: 'Elige una talla.' };
  const db = await getDb();
  const [row] = await db
    .select({ stock: variant.stock, active: product.active })
    .from(variant)
    .innerJoin(product, eq(product.id, variant.productId))
    .where(eq(variant.id, id));
  if (!row?.active || row.stock < 1) return { error: 'Esa talla está agotada.' };
  const lines = await readCart();
  const line = lines.find((l) => l[0] === id);
  const max = Math.min(MAX_QTY, row.stock);
  if (line && line[1] >= max) return { error: `Ya tienes en el carrito todas las unidades que puedes pedir (${max}).` };
  if (line) line[1] += 1;
  else lines.push([id, 1]);
  await writeCart(lines);
  revalidatePath('/', 'layout');
  return { ok: 'Añadido al carrito.' };
}

export async function setQty(form: FormData) {
  const id = Number(form.get('variant'));
  const qty = Math.min(MAX_QTY, Math.trunc(Number(form.get('qty'))) || 0);
  const lines = await readCart();
  await writeCart(lines.flatMap((l) => (l[0] !== id ? [l] : qty > 0 ? [[id, qty] as [number, number]] : [])));
  revalidatePath('/', 'layout');
}

/* ---------- Compra ---------- */
const phone = z.string().trim().regex(/^[267]\d{3}[- ]?\d{4}$/, 'Escribe un teléfono de El Salvador de 8 dígitos.');
const shipping = z.object({
  name: z.string().trim().min(3, 'Escribe el nombre de quien recibe.').max(100),
  phone,
  department: z.enum(DEPARTMENTS, 'Elige un departamento.'),
  municipality: z.string().trim().min(2, 'Escribe el municipio.').max(80),
  address: z.string().trim().min(8, 'Escribe la dirección completa.').max(300),
  notes: z.string().trim().max(300, 'La nota es demasiado larga.'),
});

export async function checkout(_: FormState, form: FormData): Promise<FormState> {
  const u = await requireUser('/pagar');
  const data = shipping.safeParse(Object.fromEntries(form));
  if (!data.success) return { error: data.error.issues[0].message };
  let code: string;
  try {
    code = (await createOrder(u.id, await readCart(), data.data)).code;
  } catch (e) {
    return fail(e);
  }
  await writeCart([]);
  revalidatePath('/', 'layout');
  redirect(`/cuenta/pedidos/${code}`);
}

export async function payTest(_: FormState, form: FormData): Promise<FormState> {
  const code = String(form.get('code'));
  const u = await requireUser(`/cuenta/pedidos/${code}`);
  const method = String(form.get('method'));
  if (!Object.hasOwn(PAYMENT_METHODS, method)) return { error: 'Elige una forma de pago.' };
  try {
    await approveTestPayment(code, u.id, method as PaymentMethod);
  } catch (e) {
    return fail(e);
  }
  revalidatePath('/', 'layout');
  return {};
}

export async function cancelMine(_: FormState, form: FormData): Promise<FormState> {
  const u = await requireUser();
  try {
    await moveOrder(String(form.get('code')), 'pendiente', 'cancelado', u.id);
  } catch (e) {
    return fail(e);
  }
  revalidatePath('/', 'layout');
  return {};
}

/* ---------- Cuenta ---------- */
export async function saveProfile(_: FormState, form: FormData): Promise<FormState> {
  const u = await requireUser();
  const data = z
    .object({ name: z.string().trim().min(2, 'Escribe tu nombre.').max(100), phone: z.union([z.literal(''), phone], 'Escribe un teléfono de El Salvador de 8 dígitos.') })
    .safeParse(Object.fromEntries(form));
  if (!data.success) return { error: data.error.issues[0].message };
  const db = await getDb();
  await db.update(user).set({ name: data.data.name, phone: data.data.phone || null, updatedAt: new Date() }).where(eq(user.id, u.id));
  revalidatePath('/', 'layout');
  return { ok: 'Datos guardados.' };
}

export async function emptyCart() {
  await writeCart([]);
}
