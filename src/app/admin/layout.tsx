import type { Metadata } from 'next';
import Link from 'next/link';
import { requireAdmin } from '@/lib/auth';

export const metadata: Metadata = { title: 'Administración', robots: { index: false } };

// Cada página vuelve a llamar a requireAdmin: el layout no se ejecuta en cada navegación
export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  await requireAdmin();
  return (
    <div className="adm">
      <nav aria-label="Administración">
        <Link href="/admin">Resumen</Link>
        <Link href="/admin/pedidos">Pedidos</Link>
        <Link href="/admin/productos">Productos</Link>
        <Link href="/admin/usuarios">Usuarios</Link>
      </nav>
      <div>{children}</div>
    </div>
  );
}
