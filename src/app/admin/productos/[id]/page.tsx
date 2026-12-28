import Link from 'next/link';
import { notFound } from 'next/navigation';
import { saveProduct } from '@/app/admin/actions';
import { ActionForm, SizeRows } from '@/components/forms';
import { Garment } from '@/components/garment';
import { findProduct } from '@/lib/admin';
import { requireAdmin } from '@/lib/auth';
import { sizesOf } from '@/lib/catalog';
import { CATEGORIES } from '@/lib/config';

// /admin/productos/nuevo usa este mismo formulario, vacío
export default async function EditProduct({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const { id } = await params;
  const isNew = id === 'nuevo';
  if (!isNew && !/^\d{1,9}$/.test(id)) notFound();
  const p = isNew ? null : await findProduct(Number(id));
  if (!isNew && !p) notFound();
  const sizes = p ? await sizesOf(p.id) : ['S', 'M', 'L', 'XL'].map((size) => ({ size, stock: 0 }));
  return (
    <>
      <Link className="link" href="/admin/productos">Productos</Link>
      <h1 style={{ marginTop: '.5rem' }}>{p ? p.name : 'Producto nuevo'}</h1>
      <div className="two">
        <ActionForm action={saveProduct} submit="Guardar producto" className="stack">
          {p && <input type="hidden" name="id" value={p.id} />}
          <div className="pair">
            <label>Nombre<input name="name" required maxLength={100} defaultValue={p?.name} /></label>
            <label>Dirección en la web<input name="slug" required maxLength={100} placeholder="nombre-del-producto" defaultValue={p?.slug} /></label>
          </div>
          <label>Descripción<textarea name="description" maxLength={2000} defaultValue={p?.description} /></label>
          <div className="pair">
            <label>Categoría
              <select name="category" defaultValue={p?.category}>
                {Object.entries(CATEGORIES).map(([k, label]) => <option key={k} value={k}>{label}</option>)}
              </select>
            </label>
            <label>Precio en dólares<input name="price" required inputMode="decimal" placeholder="39.00" defaultValue={p ? (p.priceCents / 100).toFixed(2) : ''} /></label>
          </div>
          <div className="pair">
            <label>Etiqueta (opcional)<input name="badge" maxLength={30} placeholder="Nuevo" defaultValue={p?.badge} /></label>
            <label>Enlace a la foto (opcional)<input name="imageUrl" type="url" placeholder="https://" defaultValue={p?.imageUrl ?? ''} /></label>
          </div>
          <div className="pair">
            <label>Color de la prenda<input name="color" type="color" defaultValue={p?.color ?? '#1f2430'} /></label>
            <label>Color de fondo<input name="backdrop" type="color" defaultValue={p?.backdrop ?? '#b9d4e6'} /></label>
          </div>
          <h2>Tallas y unidades</h2>
          <SizeRows initial={sizes.map(({ size, stock }) => ({ size, stock }))} />
          <p className="hint">Deja una talla en blanco para quitarla.</p>
          <label className="check"><input name="active" type="checkbox" defaultChecked={p?.active ?? true} />Visible en la tienda</label>
        </ActionForm>
        {p && <Garment p={p} />}
      </div>
    </>
  );
}
