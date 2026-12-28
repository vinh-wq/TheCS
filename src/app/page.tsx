import Link from 'next/link';
import { connection } from 'next/server';
import { Garment } from '@/components/garment';
import { ProductCard } from '@/components/product-card';
import { listProducts } from '@/lib/catalog';

export default async function Home() {
  await connection(); // el catálogo se lee en cada visita, nunca al compilar
  const products = await listProducts();
  return (
    <>
      <section className="hero">
        <div className="hero__t">
          <h1>Classic is a state of mind.</h1>
          <p>Ropa urbana hecha con criterio. Menos ruido, más presencia.</p>
          <div className="row">
            <Link className="btn" href="/tienda">Ver catálogo</Link>
          </div>
        </div>
        <div className="hero__g">
          {products.slice(0, 4).map(({ product: p }) => (
            <Link key={p.id} href={`/producto/${p.slug}`} aria-label={p.name}><Garment p={p} eager /></Link>
          ))}
        </div>
      </section>

      <section className="wrap">
        <div className="split">
          <h2>Lo esencial, bien hecho</h2>
          <Link className="link" href="/tienda">Ver todo el catálogo</Link>
        </div>
        <ul className="grid" style={{ marginTop: '2rem' }}>
          {products.slice(0, 8).map((x) => <ProductCard key={x.product.id} p={x.product} stock={x.stock} />)}
        </ul>
      </section>

      <section className="about" id="nosotros">
        <p>No perseguimos tendencias. Hacemos ropa que se siente tuya desde la primera vez que sales con ella.</p>
      </section>
    </>
  );
}
