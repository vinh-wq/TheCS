import Link from 'next/link';
import { OrdersTable } from '@/components/orders';
import { listOrders, summary } from '@/lib/admin';
import { requireAdmin } from '@/lib/auth';
import { money } from '@/lib/config';

export default async function Admin() {
  await requireAdmin();
  const [s, recent] = await Promise.all([summary(), listOrders({ limit: 8 })]);
  return (
    <>
      <h1>Resumen</h1>
      <dl className="figs">
        <div><dt>Ventas</dt><dd>{money(s.real)}</dd></div>
        <div><dt>Ventas de prueba</dt><dd>{money(s.test)}</dd></div>
        <div><dt>Pedidos por enviar</dt><dd>{s.toShip}</dd></div>
        <div><dt>Clientes</dt><dd>{s.customers}</dd></div>
      </dl>
      <h2>Últimos pedidos</h2>
      {recent.length ? <OrdersTable orders={recent} base="/admin/pedidos" /> : <p className="lead">Todavía no hay pedidos.</p>}
      <h2 style={{ marginTop: '2.5rem' }}>Tallas por reponer</h2>
      {s.low.length ? (
        <div className="scroll">
          <table>
            <thead><tr><th>Producto</th><th>Talla</th><th className="n">Unidades</th></tr></thead>
            <tbody>
              {s.low.map((l) => (
                <tr key={`${l.id}-${l.size}`}>
                  <td><Link className="link" href={`/admin/productos/${l.id}`}>{l.name}</Link></td><td>{l.size}</td><td className="n">{l.stock}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : <p className="lead">Todas las tallas tienen más de 3 unidades.</p>}
    </>
  );
}
