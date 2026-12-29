import Link from 'next/link';
import type { product } from '@/db/schema';
import { money } from '@/lib/config';
import { Garment } from './garment';

export function ProductCard({ p, stock, eager }: { p: typeof product.$inferSelect; stock: number; eager?: boolean }) {
  return (
    <li className="item">
      <Link href={`/producto/${p.slug}`}>
        <Garment p={p} hang eager={eager} />
        <h3>{p.name}</h3>
        <b>{money(p.priceCents)}</b>
        {(stock < 1 || p.badge) && <span className="hint">{stock < 1 ? 'Agotado' : p.badge}</span>}
        {!p.imageUrl && <span className="hint">Foto de referencia</span>}
      </Link>
    </li>
  );
}
