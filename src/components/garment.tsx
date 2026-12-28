/** Dibujo de la prenda. Se usa mientras el producto no tenga foto. */
type P = { name: string; category: string; color: string; imageUrl?: string | null };

function Shape({ category, cargo }: { category: string; cargo: boolean }) {
  switch (category) {
    case 'sudaderas':
      return (
        <>
          <path className="f" d="M68 60 34 78 14 180l28 6 12-62v82h92v-82l12 62 28-6-20-102-34-18Z" />
          <path className="f" d="M66 62c-8-46 76-46 68 0-10 22-58 22-68 0Z" />
          <path className="d" d="M78 58c-2-26 46-26 44 0-8 13-36 13-44 0Z" />
          <path className="l" d="M54 124V96M146 124V96M54 196h92M17 168l28 6M183 168l-28 6M88 72v28M112 72v24M76 148h48l12 34H64Z" />
        </>
      );
    case 'chaquetas':
      return (
        <>
          <path className="f" d="M70 54 34 74 14 180l28 6 12-62v82h92v-82l12 62 28-6-20-106-36-20Z" />
          <path className="f" d="m72 50 28 22 28-22 12 10-26 32-14-20-14 20-26-32Z" />
          <path className="l" d="M100 72v134M54 124V98M146 124V98M54 196h92M17 168l28 6M183 168l-28 6M66 168l12-26M134 168l-12-26" />
          {[98, 122, 146, 170, 190].map((y) => <circle key={y} className="w" cx="106" cy={y} r="2.6" />)}
        </>
      );
    case 'pantalones':
      return (
        <>
          <path className="f" d="M60 34h80l16 176h-48l-8-112-8 112H44Z" />
          <path className="l" d="M58.500 50h83M100 50v48M100 78c10 0 12-10 12-28M64 50c0 14-4 20-8 22M136 50c0 14 4 20 8 22M45 200h47M108 200h47" />
          {cargo && <path className="f" d="M52 116h26l-2 34H49ZM122 116h26l3 34h-27ZM52 126h25M123 126h26" />}
        </>
      );
    case 'tenis':
      return (
        <>
          <path className="f" d="M22 100c16 10 32 6 42-12l22-2c12 28 44 42 78 48 18 3 24 14 24 28H20c-2-22-2-44 2-62Z" />
          <path className="w" d="M18 160h172c2 14-4 20-14 20H32c-10 0-16-8-14-20Z" />
          <path className="l" d="m88 100 14-9M96 112l14-10M108 122l12-11M122 130l10-11M24 124c18 6 40 8 56-2l24 38M150 160c2-12 10-20 24-22" />
        </>
      );
    case 'accesorios':
      return (
        <>
          <path className="f" d="M42 142c-4-52 30-76 62-76s58 26 56 76Z" />
          <path className="f" d="M42 142h114c24 0 38 10 42 24-24-8-46-10-70-10H50c-6 0-8-6-8-14Z" />
          <path className="l" d="M104 66c-20 18-28 44-28 76M104 66c20 18 28 44 28 76M96 65h16" />
        </>
      );
    default:
      return (
        <>
          <path className="f" d="M68 50 30 70 10 116l32 14 10-20v96h96v-96l10 20 32-14-20-46-38-20c-8 18-56 18-64 0Z" />
          <path className="l" d="M60 54c10 26 70 26 80 0M52 110V92M148 110V92M52 197h96M14 108l31 13M186 108l-31 13" />
        </>
      );
  }
}

/** Gancho del que cuelga cada prenda. La barra es el borde superior del contenedor, en y = 0. */
function Hanger({ category }: { category: string }) {
  if (category === 'tenis') return <path className="h" d="M100-3 90 101M100-3l11 118" />;
  if (category === 'accesorios') return <path className="h" d="M100-3v68" />;
  return (
    <>
      <path className="h" d="M93 3c-1-12 15-12 14-1 0 8-7 8-7 16v10" />
      {category === 'pantalones'
        ? <path className="h" d="M62 28h76M70 24v16M130 24v16" />
        : category !== 'sudaderas' && <path className="h" d="M58 58 100 28l42 30" />}
    </>
  );
}

/** Costuras oscuras sobre telas claras y claras sobre telas oscuras. */
function seam(hex: string) {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  return r * 0.3 + g * 0.59 + b * 0.11 > 110 ? 'rgb(0 0 0 / .5)' : 'rgb(255 255 255 / .5)';
}

export function Garment({ p, eager, hang }: { p: P; eager?: boolean; hang?: boolean }) {
  return (
    <div className={hang ? 'garment hang' : 'garment'}>
      {p.imageUrl ? (
        // Las fotos pueden venir de cualquier dominio, por eso no se usa next/image
        // eslint-disable-next-line @next/next/no-img-element
        <img src={p.imageUrl} alt={p.name} loading={eager ? 'eager' : 'lazy'} />
      ) : (
        <svg viewBox={hang ? '0 0 200 216' : '0 20 200 200'} role="img" aria-label={`Dibujo de ${p.name}`} style={{ '--c': p.color, '--s': seam(p.color) } as React.CSSProperties}>
          <g>
            {hang && <Hanger category={p.category} />}
            <Shape category={p.category} cargo={/cargo/i.test(p.name)} />
          </g>
        </svg>
      )}
    </div>
  );
}
