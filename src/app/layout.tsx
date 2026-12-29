import type { Metadata, Viewport } from 'next';
import { Jost, Gloock } from 'next/font/google';
import Link from 'next/link';
import { getUser } from '@/lib/auth';
import { cartDetails } from '@/lib/cart';
import { BRAND, whatsapp } from '@/lib/config';
import './globals.css';

const sans = Jost({ subsets: ['latin'], variable: '--font-sans' });
const title = Gloock({ weight: '400', subsets: ['latin'], variable: '--font-title' });

export const metadata: Metadata = {
  title: { default: `${BRAND}: ropa urbana`, template: `%s | ${BRAND}` },
  description: 'Sudaderas, camisetas, denim, chaquetas y tenis.',
};
export const viewport: Viewport = { themeColor: '#08090b' };

export default async function Layout({ children }: { children: React.ReactNode }) {
  const [user, cart] = await Promise.all([getUser(), cartDetails()]);
  const count = cart.items.reduce((n, i) => n + i.qty, 0);
  const wa = whatsapp('Hola, quisiera información sobre sus productos.');
  return (
    <html lang="es-SV" className={`${sans.variable} ${title.variable}`}>
      <body>
        <header className="top">
          <Link href="/" className="mark">The Classic Style</Link>
          <nav aria-label="Principal">
            <Link href="/tienda">Catálogo</Link>
            <Link href="/#nosotros">Nosotros</Link>
            {user?.role === 'admin' && <Link href="/admin">Administrar</Link>}
          </nav>
          <nav className="me" aria-label="Tu cuenta">
            {user ? <Link href="/cuenta">Mi cuenta</Link> : <Link href="/entrar">Entrar</Link>}
            <Link href="/carrito">Carrito ({count})</Link>
          </nav>
        </header>
        <main>{children}</main>
        <footer className="foot">
          <span>© {new Date().getFullYear()} {BRAND}</span>
          <span className="row">
            <Link className="link" href="/tienda">Catálogo</Link>
            {wa && <a className="link" href={wa} target="_blank" rel="noopener">WhatsApp</a>}
          </span>
        </footer>
      </body>
    </html>
  );
}
