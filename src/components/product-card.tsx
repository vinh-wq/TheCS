import Link from 'next/link';
import type { product } from '@/db/schema';
import { money } from '@/lib/config';
import { Garment } from './garment';

export function ProductCard({ p, stock }: { p: typeof product.$inferSelect; stock: number }) {
  return (
    <li className="item">
      <Link href={`/producto/${p.slug}`}>
        <Garment p={p} />
        <h3>{p.name}</h3>
        <div className="split">
          <b>{money(p.priceCents)}</b>
          <span className="hint">{stock < 1 ? 'Agotado' : p.badge}</span>
        </div>
      </Link>
    </li>
  );
}
