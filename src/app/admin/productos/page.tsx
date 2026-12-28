import Link from 'next/link';
import { requireAdmin } from '@/lib/auth';
import { listProducts } from '@/lib/catalog';
import { CATEGORIES, money, type Category } from '@/lib/config';

export default async function Products() {
  await requireAdmin();
  const products = await listProducts({ all: true });
  return (
    <>
      <div className="split"><h1>Productos</h1><Link className="btn" href="/admin/productos/nuevo">Añadir producto</Link></div>
      <div className="scroll">
        <table>
          <thead><tr><th>Producto</th><th>Categoría</th><th>Visible</th><th className="n">Unidades</th><th className="n">Precio</th></tr></thead>
          <tbody>
            {products.map(({ product: p, stock }) => (
              <tr key={p.id}>
                <td><Link className="link" href={`/admin/productos/${p.id}`}>{p.name}</Link></td>
                <td>{CATEGORIES[p.category as Category] ?? p.category}</td>
                <td>{p.active ? 'Sí' : 'No'}</td>
                <td className="n">{stock}</td>
                <td className="n">{money(p.priceCents)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
