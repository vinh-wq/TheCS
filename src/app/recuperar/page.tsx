import type { Metadata } from 'next';
import Link from 'next/link';
import { connection } from 'next/server';
import { ForgotForm } from '@/components/auth-panel';
import { AuthShell } from '@/components/auth-page';
import { whatsapp } from '@/lib/config';
import { mailReady } from '@/lib/mail';

export const metadata: Metadata = { title: 'Recuperar contraseña' };

export default async function Page() {
  await connection();
  if (mailReady) return <AuthShell><ForgotForm /></AuthShell>;
  const wa = whatsapp('Hola, no recuerdo la contraseña de mi cuenta.');
  return (
    <AuthShell>
      <h1>Recupera tu contraseña</h1>
      <p>Todavía no podemos enviar correos de recuperación. Vuelve a intentarlo más adelante{wa ? ' o escríbenos' : ''}.</p>
      <p className="row">{wa && <a className="btn" href={wa} target="_blank" rel="noopener">Escribir por WhatsApp</a>}<Link className="link" href="/entrar">Volver a entrar</Link></p>
    </AuthShell>
  );
}
