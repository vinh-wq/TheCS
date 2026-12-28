import Link from 'next/link';
import { OrdersTable } from '@/components/orders';
import { listOrders } from '@/lib/admin';
import { requireAdmin } from '@/lib/auth';
import { STATUS, type Status } from '@/lib/config';

export default async function Orders({ searchParams }: { searchParams: Promise<{ estado?: string | string[] }> }) {
  await requireAdmin();
  const { estado } = await searchParams;
  const status = typeof estado === 'string' && Object.hasOwn(STATUS, estado) ? (estado as Status) : undefined;
  const orders = await listOrders({ status });
  return (
    <>
      <h1>Pedidos</h1>
      <nav className="cats" aria-label="Filtrar por estado" style={{ marginTop: '1.25rem' }}>
        <Link href="/admin/pedidos" aria-current={status ? undefined : 'page'}>Todos</Link>
        {Object.entries(STATUS).map(([k, label]) => (
          <Link key={k} href={`/admin/pedidos?estado=${k}`} aria-current={status === k ? 'page' : undefined}>{label}</Link>
        ))}
      </nav>
      {orders.length ? <OrdersTable orders={orders} base="/admin/pedidos" /> : <p className="lead">No hay pedidos en esta lista.</p>}
    </>
  );
}
