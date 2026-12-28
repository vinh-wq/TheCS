import Link from 'next/link';
import { notFound } from 'next/navigation';
import { setOrderStatus } from '@/app/admin/actions';
import { ActionForm } from '@/components/forms';
import { OrderDetail, StatusTag } from '@/components/orders';
import { findUser } from '@/lib/admin';
import { requireAdmin } from '@/lib/auth';
import { date, STATUS } from '@/lib/config';
import { findOrder } from '@/lib/orders';

export default async function AdminOrder({ params }: { params: Promise<{ code: string }> }) {
  await requireAdmin();
  const o = await findOrder((await params).code);
  if (!o) notFound();
  const u = await findUser(o.userId);
  return (
    <>
      <Link className="link" href="/admin/pedidos">Pedidos</Link>
      <h1 style={{ marginTop: '.5rem' }}>{o.code}</h1>
      <p className="row" style={{ marginTop: '.75rem' }}>
        <StatusTag o={o} /><span>{date(o.createdAt)}</span>
        {u && <Link className="link" href={`/admin/usuarios/${u.id}`}>{u.name}, {u.email}</Link>}
      </p>
      <div className="two">
        <OrderDetail o={o} />
        {o.status === 'cancelado' ? <p>Pedido cancelado. Sus unidades volvieron al inventario.</p> : (
          <ActionForm key={o.status} action={setOrderStatus} submit="Guardar estado" className="stack">
            <input type="hidden" name="code" value={o.code} />
            <input type="hidden" name="from" value={o.status} />
            <label>Estado
              <select name="to" defaultValue={o.status}>
                {Object.entries(STATUS).map(([k, label]) => <option key={k} value={k}>{label}</option>)}
              </select>
            </label>
            <p className="hint">Al cancelar, las unidades vuelven al inventario y el pedido no se puede reabrir.</p>
          </ActionForm>
        )}
      </div>
    </>
  );
}
