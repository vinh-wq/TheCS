import { smallPhoto } from '@/lib/config';

type P = { name: string; category: string; imageUrl?: string | null };

/** Miniatura de la prenda. Sin foto propia se usa la de su categoría, ya recortada y con su gancho (public/prendas). */
export function Garment({ p, eager, hang }: { p: P; eager?: boolean; hang?: boolean }) {
  return (
    <div className={`garment${hang ? ' hang' : ''}${p.imageUrl ? '' : ' ref'}`}>
      {/* Las fotos pueden venir de cualquier dominio, por eso no se usa next/image */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={p.imageUrl ? smallPhoto(p.imageUrl) : `/prendas/${p.category}.webp`} alt={p.imageUrl ? p.name : ''} loading={eager ? 'eager' : 'lazy'} />
    </div>
  );
}
