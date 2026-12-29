'use client';
/* eslint-disable @next/next/no-img-element */
import { useRef, useState } from 'react';
import { smallPhoto } from '@/lib/config';

/** Fotos de un producto: se deslizan con el dedo, con las flechas o con las miniaturas. */
export function Gallery({ photos, name }: { photos: string[]; name: string }) {
  const track = useRef<HTMLUListElement>(null);
  const target = useRef<number | null>(null);
  const [at, setAt] = useState(0);
  const go = (i: number) => {
    const el = track.current;
    const to = (i + photos.length) % photos.length;
    setAt(to);
    target.current = to;
    el?.scrollTo({ left: el.clientWidth * to });
  };
  const onScroll = () => {
    const el = track.current;
    if (!el) return;
    const now = Math.round(el.scrollLeft / el.clientWidth);
    // Mientras avanza hacia la foto pedida no se marcan las intermedias
    if (target.current === null) setAt(now);
    else if (now === target.current) target.current = null;
  };
  const byHand = () => { target.current = null; };
  return (
    <div className="gal" role="group" aria-label={`Fotos de ${name}`}>
      <div className="gal__m">
        <ul ref={track} className="gal__t" tabIndex={0} onScroll={onScroll} onPointerDown={byHand} onTouchStart={byHand} onWheel={byHand} onKeyDown={byHand}>
          {photos.map((src, i) => (
            <li key={src}><img src={src} alt={`${name}, foto ${i + 1} de ${photos.length}`} loading={i ? 'lazy' : 'eager'} /></li>
          ))}
        </ul>
        {photos.length > 1 && (
          <>
            <button type="button" className="gal__a" aria-label="Foto anterior" onClick={() => go(at - 1)}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m15 5-7 7 7 7" /></svg></button>
            <button type="button" className="gal__a next" aria-label="Foto siguiente" onClick={() => go(at + 1)}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 5 7 7-7 7" /></svg></button>
          </>
        )}
      </div>
      {photos.length > 1 && (
        <ul className="gal__n">
          {photos.map((src, i) => (
            <li key={src}>
              <button type="button" aria-label={`Ver foto ${i + 1}`} aria-current={i === at ? 'true' : undefined} onClick={() => go(i)}><img src={smallPhoto(src)} alt="" /></button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
