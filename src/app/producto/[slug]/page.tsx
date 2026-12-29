import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { addToCart } from '@/app/actions';
import { ActionForm } from '@/components/forms';
import { Gallery } from '@/components/gallery';
import { Garment } from '@/components/garment';
import { bySlug } from '@/lib/catalog';
import { CATEGORIES, money, whatsapp, type Category } from '@/lib/config';

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await bySlug((await params).slug);
  return { title: p?.name ?? 'Producto no encontrado', description: p?.description || undefined };
}

export default async function ProductPage({ params }: Props) {
  const p = await bySlug((await params).slug);
  if (!p) notFound();
  const left = p.sizes.reduce((n, s) => n + s.stock, 0);
  const wa = whatsapp(`Hola, me interesa ${p.name} (${money(p.priceCents)}). ¿Me dan más información?`);
  return (
    <section className="pdp">
      {p.imageUrl
        ? <Gallery key={p.id} photos={[p.imageUrl, ...p.photos]} name={p.name} />
        : <div className="pdp__g"><Garment p={p} eager hang /><p className="hint">Foto de referencia</p></div>}
      <div className="pdp__i">
        <Link className="link" href={`/tienda?categoria=${p.category}`}>{CATEGORIES[p.category as Category] ?? 'Catálogo'}</Link>
        <h1>{p.name}</h1>
        <p className="price">{money(p.priceCents)}</p>
        {p.badge && <p className="hint">{p.badge}</p>}
        {p.description && <p>{p.description}</p>}
        {left ? (
          <ActionForm action={addToCart} submit="Añadir al carrito">
            <div role="radiogroup" aria-label="Talla">
              <b>Talla</b>
              <div className="sizes">
                {p.sizes.map((s) => (
                  <label key={s.id}>
                    <input type="radio" name="variant" value={s.id} disabled={s.stock < 1} defaultChecked={p.sizes.length === 1} />
                    <span>{s.size}</span>
                  </label>
                ))}
              </div>
            </div>
          </ActionForm>
        ) : <p className="msg bad">Agotado por ahora.</p>}
        <div className="row">
          <Link className="link" href="/carrito">Ver el carrito</Link>
          {wa && <a className="link" href={wa} target="_blank" rel="noopener">Preguntar por WhatsApp</a>}
        </div>
      </div>
    </section>
  );
}
