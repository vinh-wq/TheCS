import type { Metadata } from 'next';
import { ResetForm } from '@/components/auth-panel';
import { AuthShell } from '@/components/auth-page';

// El enlace lleva una clave de un solo uso: que no salga en buscadores ni se envíe a otros sitios
export const metadata: Metadata = { title: 'Contraseña nueva', robots: { index: false }, referrer: 'no-referrer' };

export default async function Page({ searchParams }: { searchParams: Promise<{ token?: string | string[] }> }) {
  const { token } = await searchParams;
  return <AuthShell><ResetForm token={typeof token === 'string' ? token : ''} /></AuthShell>;
}
