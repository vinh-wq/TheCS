import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { checkout } from '@/app/actions';
import { ActionForm } from '@/components/forms';
import { requireUser } from '@/lib/auth';
import { cartDetails } from '@/lib/cart';
import { DEPARTMENTS, money } from '@/lib/config';

export const metadata: Metadata = { title: 'Datos de envío' };

export default async function Checkout() {
  const u = await requireUser('/pagar');
  const { items, totalCents } = await cartDetails();
  if (!items.length) redirect('/carrito');
  return (
    <div className="wrap">
      <h1>¿Dónde lo enviamos?</h1>
      <div className="two">
        <ActionForm action={checkout} submit="Confirmar pedido" className="stack">
          <div className="pair">
            <label>Nombre de quien recibe<input name="name" required maxLength={100} defaultValue={u.name} autoComplete="name" /></label>
            <label>Teléfono<input name="phone" type="tel" required placeholder="7000-0000" defaultValue={u.phone ?? ''} autoComplete="tel-national" /></label>
          </div>
          <div className="pair">
            <label>Departamento
              <select name="department" required defaultValue="">
                <option value="" disabled>Elige uno</option>
                {DEPARTMENTS.map((d) => <option key={d}>{d}</option>)}
              </select>
            </label>
            <label>Municipio<input name="municipality" required maxLength={80} autoComplete="address-level2" /></label>
          </div>
          <label>Dirección<input name="address" required maxLength={300} placeholder="Colonia, calle, número de casa y punto de referencia" autoComplete="street-address" /></label>
          <label>Nota para la entrega (opcional)<textarea name="notes" maxLength={300} /></label>
        </ActionForm>
        <aside className="sum">
          <h2>Tu pedido</h2>
          {items.map((i) => (
            <div className="split" key={i.variant.id}>
              <span>{i.qty} × {i.product.name}, talla {i.variant.size}</span>
              <span>{money(i.qty * i.product.priceCents)}</span>
            </div>
          ))}
          <div className="split total"><span>Total</span><span>{money(totalCents)}</span></div>
          <p className="hint">El pago es el siguiente paso.</p>
        </aside>
      </div>
    </div>
  );
}
