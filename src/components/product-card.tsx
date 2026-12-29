/* eslint-disable @next/next/no-img-element */
import Link from 'next/link';
import type { product } from '@/db/schema';
import { money, smallPhoto } from '@/lib/config';
import { Garment } from './garment';

export function ProductCard({ p, stock }: { p: typeof product.$inferSelect; stock: number }) {
  return (
    <li className={p.imageUrl ? 'item shot' : 'item'}>
      <Link href={`/producto/${p.slug}`}>
        {p.imageUrl ? (
          <div className="photo">
            <img src={smallPhoto(p.imageUrl)} alt="" loading="lazy" />
            {p.photos[0] && <img src={smallPhoto(p.photos[0])} alt="" loading="lazy" />}
          </div>
        ) : <Garment p={p} hang />}
        <h3>{p.name}</h3>
        <b>{money(p.priceCents)}</b>
        {(stock < 1 || p.badge) && <span className="hint">{stock < 1 ? 'Agotado' : p.badge}</span>}
        {!p.imageUrl && <span className="hint">Foto de referencia</span>}
      </Link>
    </li>
  );
}
