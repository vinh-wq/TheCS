import Link from 'next/link';
import { connection } from 'next/server';
import { ProductCard } from '@/components/product-card';
import { listProducts } from '@/lib/catalog';

export default async function Home() {
  await connection(); // el catálogo se lee en cada visita, nunca al compilar
  const products = await listProducts();
  return (
    <>
      <section className="hero">
        <h1>Classic is a state of mind.</h1>
        <div className="split">
          <p>Ropa urbana hecha con criterio. Menos ruido, más presencia.</p>
          <Link className="btn" href="/tienda">Ver catálogo</Link>
        </div>
        <ul className="grid">
          {products.slice(0, 4).map((x) => <ProductCard key={x.product.id} p={x.product} stock={x.stock} eager />)}
        </ul>
      </section>

      {products.length > 4 && (
        <section className="wrap">
          <div className="split">
            <h2>Lo esencial, bien hecho</h2>
            <Link className="link" href="/tienda">Ver todo el catálogo</Link>
          </div>
          <ul className="grid">
            {products.slice(4, 12).map((x) => <ProductCard key={x.product.id} p={x.product} stock={x.stock} />)}
          </ul>
        </section>
      )}

      <section className="about" id="nosotros">
        <h2>Ropa urbana para vestir bien todos los días.</h2>
        <div>
          <p>Elige tu talla, haz tu pedido y síguelo desde tu cuenta. Coordinamos la entrega contigo.</p>
          <Link className="btn alt" href="/tienda">Encontrar mi prenda</Link>
        </div>
      </section>
    </>
  );
}
