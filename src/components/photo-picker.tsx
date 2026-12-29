'use client';
/* eslint-disable @next/next/no-img-element */
import { useState } from 'react';
import { MAX_PHOTOS, smallPhoto } from '@/lib/config';

const toBlob = (c: HTMLCanvasElement, type: string) => new Promise<Blob | null>((r) => c.toBlob(r, type, 0.88));

/** Reduce la foto en el propio equipo: sube más rápido y no choca con el límite de tamaño. */
async function shrink(file: File) {
  const img = await createImageBitmap(file, { imageOrientation: 'from-image' });
  const alpha = file.type === 'image/png' || file.type === 'image/webp';
  for (const side of [1800, 1200, 800]) {
    const k = Math.min(1, side / Math.max(img.width, img.height));
    const c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(img.width * k));
    c.height = Math.max(1, Math.round(img.height * k));
    c.getContext('2d')!.drawImage(img, 0, 0, c.width, c.height);
    const b = await toBlob(c, alpha ? 'image/webp' : 'image/jpeg');
    if (b && b.size < 4e6) return b;
  }
  throw new Error('grande');
}

async function send(file: File) {
  let body: Blob;
  try {
    body = await shrink(file);
  } catch {
    throw new Error(`No se pudo abrir «${file.name}». Usa una foto JPG o PNG.`);
  }
  const r = await fetch('/api/fotos', { method: 'POST', body, headers: { 'Content-Type': body.type } }).catch(() => null);
  const j = await r?.json().catch(() => null);
  if (!r?.ok || !j?.url) throw new Error(j?.error ?? `No se pudo subir «${file.name}». Revisa tu conexión e inténtalo de nuevo.`);
  return j.url as string;
}

/** Fotos de un producto en el panel: subir, ordenar y quitar. La primera es la portada. */
export function PhotoPicker({ initial }: { initial: string[] }) {
  const [list, setList] = useState(initial);
  const [pending, setPending] = useState(0);
  const [error, setError] = useState('');
  const [link, setLink] = useState('');
  const [over, setOver] = useState(false);
  const room = MAX_PHOTOS - list.length - pending;

  async function add(files: File[]) {
    setError(files.length > room ? `Puedes poner hasta ${MAX_PHOTOS} fotos por producto.` : '');
    const batch = files.slice(0, Math.max(0, room));
    setPending((n) => n + batch.length);
    for (const f of batch) {
      try {
        const url = await send(f);
        setList((l) => [...l, url]);
      } catch (e) {
        setError((e as Error).message);
      }
      setPending((n) => n - 1);
    }
  }
  function addLink() {
    const url = link.trim();
    if (!/^https:\/\/\S+$/.test(url)) return setError('El enlace debe empezar por https://');
    if (list.includes(url)) return setError('Esa foto ya está en la lista.');
    if (room < 1) return setError(`Puedes poner hasta ${MAX_PHOTOS} fotos por producto.`);
    setError('');
    setLink('');
    setList([...list, url]);
  }
  const move = (i: number, to: number) => setList((l) => {
    const n = [...l];
    n.splice(to, 0, ...n.splice(i, 1));
    return n;
  });

  return (
    <div className="pick" role="group" aria-label="Fotos">
      <b>Fotos</b>
      <input type="hidden" name="photos" value={list.join('\n')} />
      {pending > 0 && <input type="hidden" name="uploading" value="1" />}
      {(list.length > 0 || pending > 0) && (
        <ul>
          {list.map((src, i) => (
            <li key={src}>
              <img src={smallPhoto(src)} alt={`Foto ${i + 1}`} />
              {i === 0 && <span>Portada</span>}
              <div>
                <button type="button" disabled={i === 0} aria-label={`Mover la foto ${i + 1} antes`} onClick={() => move(i, i - 1)}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m15 5-7 7 7 7" /></svg></button>
                <button type="button" aria-label={`Quitar la foto ${i + 1}`} onClick={() => setList(list.filter((x) => x !== src))}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" /></svg></button>
                <button type="button" disabled={i === list.length - 1} aria-label={`Mover la foto ${i + 1} después`} onClick={() => move(i, i + 1)}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 5 7 7-7 7" /></svg></button>
              </div>
            </li>
          ))}
          {Array.from({ length: pending }, (_, i) => <li key={`p${i}`} className="wait">Subiendo…</li>)}
        </ul>
      )}
      <label
        className={over ? 'drop on' : 'drop'}
        onDragOver={(e) => { e.preventDefault(); setOver(true); }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => { e.preventDefault(); setOver(false); void add([...e.dataTransfer.files].filter((f) => f.type.startsWith('image/'))); }}
      >
        <input type="file" accept="image/jpeg,image/png,image/webp" multiple disabled={room < 1} onChange={(e) => { void add([...(e.target.files ?? [])]); e.target.value = ''; }} />
        {room < 1 ? `Ya tienes ${MAX_PHOTOS} fotos` : 'Elegir fotos o arrastrarlas aquí'}
      </label>
      <p className="hint">La primera es la portada. Hasta {MAX_PHOTOS} fotos; en vertical se ven mejor. Los cambios se aplican al guardar el producto.</p>
      <details>
        <summary>Usar un enlace</summary>
        <div className="search">
          <input type="url" aria-label="Enlace de la foto" placeholder="https://" value={link} onChange={(e) => setLink(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addLink(); } }} />
          <button type="button" className="btn alt" onClick={addLink}>Añadir</button>
        </div>
      </details>
      {error && <p className="msg bad" role="alert">{error}</p>}
    </div>
  );
}
