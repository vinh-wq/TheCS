import { randomBytes } from 'node:crypto';
import sharp from 'sharp';
import { getDb, photo } from '@/db';
import { getUser } from '@/lib/auth';

// Vercel corta las peticiones de más de 4,5 MB; el panel reduce la foto antes de enviarla
const MAX = 4.4 * 1024 * 1024;
const fail = (error: string, status: number) => Response.json({ error }, { status });

/** Recibe una foto del panel y la guarda en dos tamaños. Al volver a codificarla se pierden los datos ocultos, como la ubicación. */
export async function POST(req: Request) {
  const origin = req.headers.get('origin');
  if (!origin || new URL(origin).host !== req.headers.get('host')) return fail('Petición no permitida.', 403);
  const u = await getUser();
  if (u?.role !== 'admin') return fail('Entra como administrador para subir fotos.', 403);
  if (Number(req.headers.get('content-length')) > MAX) return fail('La foto pesa demasiado.', 413);
  const input = Buffer.from(await req.arrayBuffer());
  if (!input.length || input.length > MAX) return fail('La foto pesa demasiado.', 413);

  let full: Buffer, small: Buffer;
  try {
    const img = sharp(input, { limitInputPixels: 40_000_000 });
    if (!['jpeg', 'png', 'webp'].includes((await img.metadata()).format ?? '')) return fail('Usa una foto JPG, PNG o WebP.', 415);
    const size = (w: number, h: number, quality: number) =>
      img.clone().rotate().resize(w, h, { fit: 'inside', withoutEnlargement: true }).webp({ quality }).toBuffer();
    [full, small] = await Promise.all([size(1280, 1600, 78), size(600, 750, 72)]);
  } catch {
    return fail('No se pudo leer la foto.', 415);
  }
  const id = randomBytes(12).toString('hex');
  const db = await getDb();
  await db.insert(photo).values({ id, full, small });
  return Response.json({ url: `/fotos/${id}.webp` });
}
