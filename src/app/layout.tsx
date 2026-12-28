import type { Metadata, Viewport } from 'next';
import { Archivo, Rokkitt } from 'next/font/google';
import Link from 'next/link';
import { getUser } from '@/lib/auth';
import { readCart } from '@/lib/cart';
import { BRAND, whatsapp } from '@/lib/config';
import './globals.css';

const sans = Archivo({ subsets: ['latin'], variable: '--font-sans' });
const slab = Rokkitt({ subsets: ['latin'], variable: '--font-slab' });

export const metadata: Metadata = {
  title: { default: `${BRAND}: ropa urbana`, template: `%s | ${BRAND}` },
  description: 'Sudaderas, camisetas, denim, chaquetas y tenis. Drop 01 disponible.',
};
export const viewport: Viewport = { themeColor: '#0f3d2e' };

export default async function Layout({ children }: { children: React.ReactNode }) {
  const [user, cart] = await Promise.all([getUser(), readCart()]);
  const count = cart.reduce((n, l) => n + l[1], 0);
  const wa = whatsapp('Hola, quisiera información sobre sus productos.');
  return (
    <html lang="es-SV" className={`${sans.variable} ${slab.variable}`}>
      <body>
        <header className="top">
          <Link href="/" className="mark">The Classic Style</Link>
          <nav aria-label="Principal">
            <Link href="/tienda">Tienda</Link>
            <Link href="/#drop">Drop 01</Link>
            <Link href="/#nosotros">Nosotros</Link>
          </nav>
          <nav className="me" aria-label="Tu cuenta">
            {user?.role === 'admin' && <Link href="/admin">Administrar</Link>}
            {user ? <Link href="/cuenta">Mi cuenta</Link> : <Link href="/entrar">Entrar</Link>}
            <Link href="/carrito">Carrito ({count})</Link>
          </nav>
        </header>
        <main>{children}</main>
        <footer className="foot">
          <span>© {new Date().getFullYear()} {BRAND}</span>
          <span className="row">
            <Link className="link" href="/tienda">Tienda</Link>
            {wa && <a className="link" href={wa} target="_blank" rel="noopener">WhatsApp</a>}
          </span>
        </footer>
      </body>
    </html>
  );
}
