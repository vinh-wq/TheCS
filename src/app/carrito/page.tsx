import type { Metadata } from 'next';
import Link from 'next/link';
import { setQty } from '@/app/actions';
import { Garment } from '@/components/garment';
import { cartDetails, MAX_QTY } from '@/lib/cart';
import { money } from '@/lib/config';

export const metadata: Metadata = { title: 'Carrito' };

export default async function Cart() {
  const { items, totalCents } = await cartDetails();
  if (!items.length) {
    return (
      <div className="wrap">
        <h1>Tu carrito está vacío</h1>
        <p className="lead">Cuando añadas una prenda aparecerá aquí.</p>
        <p style={{ marginTop: '1.5rem' }}><Link className="btn" href="/tienda">Ir a la tienda</Link></p>
      </div>
    );
  }
  const short = items.some((i) => i.qty > i.variant.stock);
  return (
    <div className="wrap">
      <h1>Carrito</h1>
      <div className="two">
        <ul className="lines">
          {items.map(({ product: p, variant: v, qty }) => (
            <li key={v.id}>
              <Link href={`/producto/${p.slug}`} aria-label={p.name}><Garment p={p} /></Link>
              <div>
                <h3>{p.name}</h3>
                <p className="hint">Talla {v.size}</p>
                <form action={setQty} className="qty">
                  <input type="hidden" name="variant" value={v.id} />
                  <button name="qty" value={qty - 1} aria-label={`Quitar una unidad de ${p.name}`}>−</button>
                  <span>{qty}</span>
                  <button name="qty" value={qty + 1} disabled={qty >= Math.min(MAX_QTY, v.stock)} aria-label={`Añadir una unidad de ${p.name}`}>+</button>
                </form>
                {qty > v.stock && <p className="msg bad">{v.stock ? `Solo quedan ${v.stock}.` : 'Se agotó esta talla.'}</p>}
              </div>
              <b>{money(p.priceCents * qty)}</b>
            </li>
          ))}
        </ul>
        <aside className="sum">
          <div className="split"><span>Envío</span><span>Se confirma contigo</span></div>
          <div className="split total"><span>Total</span><span>{money(totalCents)}</span></div>
          {short ? <p className="msg bad">Ajusta las unidades marcadas para continuar.</p> : <Link className="btn" href="/pagar">Continuar con la compra</Link>}
        </aside>
      </div>
    </div>
  );
}
