import Link from 'next/link';
import type { order, orderItem } from '@/db/schema';
import { date, money, PAYMENT_METHODS, STATUS, type PaymentMethod } from '@/lib/config';

type Order = typeof order.$inferSelect;

export const StatusTag = ({ o }: { o: Order }) => (
  <span className={`st ${o.status}`}>{STATUS[o.status]}{o.paymentTest ? ' (prueba)' : ''}</span>
);

export function OrdersTable({ orders, base }: { orders: (Order & { customer?: string })[]; base: string }) {
  const withCustomer = orders.some((o) => o.customer);
  return (
    <div className="scroll">
      <table>
        <thead><tr><th>Pedido</th><th>Fecha</th>{withCustomer && <th>Cliente</th>}<th>Estado</th><th className="n">Total</th></tr></thead>
        <tbody>
          {orders.map((o) => (
            <tr key={o.id}>
              <td><Link className="link" href={`${base}/${o.code}`}>{o.code}</Link></td>
              <td>{date(o.createdAt)}</td>
              {withCustomer && <td>{o.customer}</td>}
              <td><StatusTag o={o} /></td>
              <td className="n">{money(o.totalCents)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function OrderDetail({ o }: { o: Order & { items: (typeof orderItem.$inferSelect)[] } }) {
  return (
    <div className="stack">
      <div className="sum">
        {o.items.map((i) => (
          <div className="split" key={i.id}>
            <span>{i.qty} × {i.name}, talla {i.size}</span>
            <span>{money(i.qty * i.unitCents)}</span>
          </div>
        ))}
        <div className="split total"><span>Total</span><span>{money(o.totalCents)}</span></div>
        {o.paymentMethod && <p className="hint">{PAYMENT_METHODS[o.paymentMethod as PaymentMethod]}{o.paymentTest ? ', pago de prueba sin cobro real' : ''}</p>}
      </div>
      <div>
        <h3>Envío</h3>
        <p>{o.name}, {o.phone}</p>
        <p>{o.address}</p>
        <p>{o.municipality}, {o.department}</p>
        {o.notes && <p className="hint">Nota: {o.notes}</p>}
      </div>
    </div>
  );
}
