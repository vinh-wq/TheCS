import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { cancelMine, payTest } from '@/app/actions';
import { ActionForm } from '@/components/forms';
import { OrderDetail, StatusTag } from '@/components/orders';
import { requireUser } from '@/lib/auth';
import { date, money, PAYMENT_METHODS } from '@/lib/config';
import { findOrder } from '@/lib/orders';

export const metadata: Metadata = { title: 'Pedido' };

export default async function MyOrder({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  const u = await requireUser(`/cuenta/pedidos/${code}`);
  const o = await findOrder(code, u.id);
  if (!o) notFound();
  return (
    <div className="wrap">
      <Link className="link" href="/cuenta">Mi cuenta</Link>
      <h1 style={{ marginTop: '.75rem' }}>Pedido <span className="code">{o.code}</span></h1>
      <p className="row" style={{ marginTop: '.9rem' }}><StatusTag o={o} /><span>{date(o.createdAt)}</span></p>
      <div className="two">
        <OrderDetail o={o} />
        {o.status === 'pendiente' ? (
          <div className="stack">
            <section className="pay">
              <h2>Pagar con Wompi</h2>
              <p className="beta">Versión beta: estos botones simulan el pago. No se cobra nada ni se piden datos de tarjeta.</p>
              <ActionForm action={payTest}>
                <input type="hidden" name="code" value={o.code} />
                {Object.entries(PAYMENT_METHODS).map(([k, label]) => (
                  <button className="btn" name="method" value={k} key={k}><span>{label}</span><span>{money(o.totalCents)}</span></button>
                ))}
              </ActionForm>
            </section>
            <ActionForm action={cancelMine} submit="Cancelar pedido" tone="quiet" confirm="¿Cancelar este pedido?">
              <input type="hidden" name="code" value={o.code} />
            </ActionForm>
          </div>
        ) : (
          <div className="stack">
            {o.status === 'cancelado'
              ? <p>Este pedido se canceló y sus prendas volvieron a la tienda.</p>
              : <p>Pago recibido{o.paymentTest ? ' en modo de prueba' : ''}. Aquí verás cómo avanza tu pedido.</p>}
            <p><Link className="btn" href="/tienda">Seguir comprando</Link></p>
          </div>
        )}
      </div>
    </div>
  );
}
