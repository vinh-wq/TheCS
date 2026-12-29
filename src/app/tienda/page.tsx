import type { Metadata } from 'next';
import Link from 'next/link';
import { ProductCard } from '@/components/product-card';
import { listProducts } from '@/lib/catalog';
import { CATALOG_BETA, CATEGORIES } from '@/lib/config';

export const metadata: Metadata = { title: 'Catálogo' };

export default async function Shop({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams;
  const category = typeof sp.categoria === 'string' && Object.hasOwn(CATEGORIES, sp.categoria) ? sp.categoria : undefined;
  const q = typeof sp.q === 'string' ? sp.q.trim().slice(0, 60) : '';
  const products = await listProducts({ category, q });
  // Sin filtros se separa por categoría; con filtro o búsqueda va todo junto
  const groups = category || q
    ? [{ title: '', list: products }]
    : Object.entries(CATEGORIES).map(([k, title]) => ({ title, list: products.filter((x) => x.product.category === k) })).filter((g) => g.list.length);
  return (
    <div className="wrap">
      <h1>Catálogo</h1>
      {CATALOG_BETA && <p className="lead">Catálogo beta: las fotos, los precios y las existencias son de muestra.</p>}
      <div className="tools">
        <nav className="cats" aria-label="Categorías">
          <Link href="/tienda" aria-current={category ? undefined : 'page'}>Todo</Link>
          {Object.entries(CATEGORIES).map(([k, label]) => (
            <Link key={k} href={`/tienda?categoria=${k}`} aria-current={category === k ? 'page' : undefined}>{label}</Link>
          ))}
        </nav>
        <form className="search" role="search">
          {category && <input type="hidden" name="categoria" value={category} />}
          <input key={q} type="search" name="q" defaultValue={q} placeholder="Buscar prenda" aria-label="Buscar prenda" />
          <button className="btn">Buscar</button>
        </form>
      </div>
      {products.length ? (
        groups.map((g) => (
          <section key={g.title} className="group">
            {g.title && <h2>{g.title}</h2>}
            <ul className="grid shop">{g.list.map((x) => <ProductCard key={x.product.id} p={x.product} stock={x.stock} />)}</ul>
          </section>
        ))
      ) : (
        <p>No encontramos nada con esa búsqueda. <Link className="link" href="/tienda">Ver todo</Link></p>
      )}
    </div>
  );
}
