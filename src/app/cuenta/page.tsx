import type { Metadata } from 'next';
import Link from 'next/link';
import { saveProfile } from '@/app/actions';
import { ActionForm, PasswordForm, SignOut } from '@/components/forms';
import { OrdersTable } from '@/components/orders';
import { requireUser } from '@/lib/auth';
import { ordersOf } from '@/lib/orders';

export const metadata: Metadata = { title: 'Mi cuenta' };

export default async function Account() {
  const u = await requireUser();
  const orders = await ordersOf(u.id);
  return (
    <div className="wrap">
      <div className="split"><h1>Hola, {u.name}</h1><SignOut /></div>
      <div className="two">
        <section>
          <h2>Tus pedidos</h2>
          {orders.length ? <OrdersTable orders={orders} base="/cuenta/pedidos" /> : (
            <p className="lead">Todavía no has comprado nada. <Link className="link" href="/tienda">Ir a la tienda</Link></p>
          )}
        </section>
        <section className="stack">
          <h2>Tus datos</h2>
          <p className="hint">{u.email}</p>
          <ActionForm action={saveProfile} submit="Guardar datos" className="stack">
            <label>Nombre<input name="name" required maxLength={100} defaultValue={u.name} autoComplete="name" /></label>
            <label>Teléfono<input name="phone" type="tel" placeholder="7000-0000" defaultValue={u.phone ?? ''} autoComplete="tel-national" /></label>
          </ActionForm>
          <h2>Contraseña</h2>
          <PasswordForm />
        </section>
      </div>
    </div>
  );
}
