import Link from 'next/link';
import { notFound } from 'next/navigation';
import { updateUser } from '@/app/admin/actions';
import { ActionForm } from '@/components/forms';
import { OrdersTable } from '@/components/orders';
import { findUser } from '@/lib/admin';
import { requireAdmin } from '@/lib/auth';
import { date } from '@/lib/config';
import { ordersOf } from '@/lib/orders';

export default async function UserPage({ params }: { params: Promise<{ id: string }> }) {
  const me = await requireAdmin();
  const u = await findUser((await params).id);
  if (!u) notFound();
  const orders = await ordersOf(u.id);
  return (
    <>
      <Link className="link" href="/admin/usuarios">Usuarios</Link>
      <h1 style={{ marginTop: '.5rem' }}>{u.name}</h1>
      <p className="lead">{u.email}{u.phone ? `, ${u.phone}` : ''}. Registro: {date(u.createdAt)}.</p>
      <div className="two">
        <section>
          <h2>Pedidos</h2>
          {orders.length ? <OrdersTable orders={orders} base="/admin/pedidos" /> : <p className="lead">Sin pedidos.</p>}
        </section>
        <section className="stack">
          <h2>Acceso</h2>
          {u.id === me.id ? <p>Esta es tu cuenta. Otro administrador tendría que cambiar tu acceso.</p> : (
            <ActionForm action={updateUser} submit="Guardar acceso" className="stack">
              <input type="hidden" name="id" value={u.id} />
              <label>Tipo de cuenta
                <select name="role" defaultValue={u.role}><option value="cliente">Cliente</option><option value="admin">Administrador</option></select>
              </label>
              <label className="check"><input type="checkbox" name="blocked" defaultChecked={u.blocked} />Bloquear la cuenta</label>
            </ActionForm>
          )}
        </section>
      </div>
    </>
  );
}
