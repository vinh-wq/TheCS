type P = { name: string; category: string; imageUrl?: string | null };

/** Foto de la prenda. Sin foto propia se usa la de su categoría, ya recortada y con su gancho (public/prendas). */
export function Garment({ p, eager, hang }: { p: P; eager?: boolean; hang?: boolean }) {
  const own = !!p.imageUrl;
  return (
    <div className={`garment${hang ? ' hang' : ''}${own ? '' : ' ref'}`}>
      {/* Las fotos pueden venir de cualquier dominio, por eso no se usa next/image */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={p.imageUrl || `/prendas/${p.category}.webp`} alt={own ? p.name : ''} loading={eager ? 'eager' : 'lazy'} />
    </div>
  );
}
