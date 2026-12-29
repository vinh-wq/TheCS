'use server';

import { and, eq, notInArray, sql } from 'drizzle-orm';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { z } from 'zod';
import { getDb, photo, product, session, user, variant } from '@/db';
import type { FormState } from '@/app/actions';
import { requireAdmin } from '@/lib/auth';
import { CATEGORIES, MAX_PHOTOS, STATUS, type Category, type Status } from '@/lib/config';
import { moveOrder, ShopError } from '@/lib/orders';

const productForm = z.object({
  name: z.string().trim().min(2, 'Escribe el nombre.').max(100),
  slug: z.string().trim().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, 'La dirección solo admite minúsculas, números y guiones.').max(100),
  description: z.string().trim().max(2000),
  category: z.enum(Object.keys(CATEGORIES) as [Category, ...Category[]], 'Elige una categoría.'),
  price: z.string().trim().regex(/^\d{1,5}(\.\d{1,2})?$/, 'Escribe el precio así: 39.00'),
  badge: z.string().trim().max(30),
  photos: z.string().transform((s) => s.split(/\s+/).filter(Boolean)).pipe(
    z.array(z.union([z.url({ protocol: /^https$/ }), z.string().regex(/^\/(catalogo|fotos)\/[a-z0-9-]+\.webp$/)], 'Hay una foto con un enlace no válido. Debe empezar por https://'))
      .max(MAX_PHOTOS, `Puedes poner hasta ${MAX_PHOTOS} fotos.`)
      .refine((l) => new Set(l).size === l.length, 'Hay una foto repetida.'),
  ),
});

export async function saveProduct(_: FormState, form: FormData): Promise<FormState> {
  await requireAdmin();
  if (form.has('uploading')) return { error: 'Espera a que terminen de subir las fotos.' };
  const parsed = productForm.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { error: parsed.error.issues[0].message };

  const stocks = form.getAll('stock').map(String);
  const sizes = form.getAll('size').map((s, i) => ({ size: String(s).trim(), stock: Number(stocks[i] || 0) })).filter((s) => s.size);
  if (!sizes.length) return { error: 'Añade al menos una talla.' };
  if (new Set(sizes.map((s) => s.size)).size !== sizes.length) return { error: 'Hay una talla repetida.' };
  if (sizes.some((s) => s.size.length > 20 || !Number.isInteger(s.stock) || s.stock < 0 || s.stock > 100000)) return { error: 'Revisa las tallas y unidades.' };

  const { price, photos: [cover, ...photos], ...rest } = parsed.data;
  const values = { ...rest, imageUrl: cover ?? null, photos, priceCents: Math.round(Number(price) * 100), active: form.get('active') === 'on' };
  const id = Number(form.get('id')) || null;
  const db = await getDb();
  const [clash] = await db.select({ id: product.id }).from(product).where(eq(product.slug, values.slug));
  if (clash && clash.id !== id) return { error: 'Ya hay otro producto con esa dirección.' };

  await db.transaction(async (tx) => {
    const [row] = id
      ? await tx.update(product).set(values).where(eq(product.id, id)).returning({ id: product.id })
      : await tx.insert(product).values(values).returning({ id: product.id });
    await tx.delete(variant).where(and(eq(variant.productId, row.id), notInArray(variant.size, sizes.map((s) => s.size))));
    for (const s of sizes) {
      await tx.insert(variant).values({ ...s, productId: row.id }).onConflictDoUpdate({ target: [variant.productId, variant.size], set: { stock: s.stock } });
    }
  });
  // Borra las fotos subidas hace más de un día que ningún producto usa
  await db.delete(photo).where(sql`${photo.createdAt} < now() - interval '1 day' and not exists (
    select 1 from ${product} where ${product.imageUrl} = '/fotos/' || ${photo.id} || '.webp' or '/fotos/' || ${photo.id} || '.webp' = any(${product.photos}))`);
  revalidatePath('/', 'layout');
  redirect('/admin/productos');
}

export async function setOrderStatus(_: FormState, form: FormData): Promise<FormState> {
  await requireAdmin();
  const from = String(form.get('from'));
  const to = String(form.get('to'));
  if (!Object.hasOwn(STATUS, from) || !Object.hasOwn(STATUS, to)) return { error: 'Estado no válido.' };
  if (from === to) return { ok: 'Sin cambios.' };
  try {
    await moveOrder(String(form.get('code')), from as Status, to as Status);
  } catch (e) {
    if (e instanceof ShopError) return { error: e.message };
    throw e;
  }
  revalidatePath('/', 'layout');
  return { ok: 'Estado actualizado.' };
}

export async function updateUser(_: FormState, form: FormData): Promise<FormState> {
  const me = await requireAdmin();
  const id = String(form.get('id'));
  if (id === me.id) return { error: 'No puedes cambiar tu propio acceso.' };
  const role = form.get('role') === 'admin' ? 'admin' : 'cliente';
  const blocked = form.get('blocked') === 'on';
  const db = await getDb();
  await db.transaction(async (tx) => {
    await tx.update(user).set({ role, blocked, updatedAt: new Date() }).where(eq(user.id, id));
    // Al bloquear se cierran todas sus sesiones abiertas
    if (blocked) await tx.delete(session).where(eq(session.userId, id));
  });
  revalidatePath('/', 'layout');
  return { ok: 'Acceso actualizado.' };
}
