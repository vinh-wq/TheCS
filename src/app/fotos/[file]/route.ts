import { eq } from 'drizzle-orm';
import { getDb, photo } from '@/db';

/** Sirve las fotos subidas desde el panel: /fotos/<id>.webp y /fotos/<id>-s.webp (pequeña). */
export async function GET(_: Request, { params }: { params: Promise<{ file: string }> }) {
  const m = /^([0-9a-f]{24})(-s)?\.webp$/.exec((await params).file);
  if (!m) return new Response('No encontrada', { status: 404 });
  const db = await getDb();
  const [row] = await db.select({ data: m[2] ? photo.small : photo.full }).from(photo).where(eq(photo.id, m[1]));
  if (!row) return new Response('No encontrada', { status: 404 });
  // El contenido de una dirección nunca cambia, así que se guarda en la red de Vercel y en el navegador
  return new Response(new Uint8Array(row.data), {
    headers: { 'Content-Type': 'image/webp', 'Cache-Control': 'public, max-age=31536000, s-maxage=31536000, immutable' },
  });
}
