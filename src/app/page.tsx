import Link from 'next/link';
import { Garment } from '@/components/garment';
import { CATEGORIES } from '@/lib/config';

export default function Home() {
  return (
    <>
      <section className="hero">
        <h1>Classic is a state of mind.</h1>
        <div className="split">
          <p>Ropa urbana hecha con criterio. Menos ruido, más presencia.</p>
          <Link className="btn" href="/tienda">Ver catálogo</Link>
        </div>
        <ul className="grid rack">
          {(Object.keys(CATEGORIES) as (keyof typeof CATEGORIES)[]).map((k) => (
            <li key={k} className="item">
              <Link href={`/tienda?categoria=${k}`}>
                <Garment p={{ name: CATEGORIES[k], category: k }} eager hang />
                <h2>{CATEGORIES[k]}</h2>
              </Link>
            </li>
          ))}
        </ul>
      </section>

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
