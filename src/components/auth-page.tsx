import Link from 'next/link';
import { redirect } from 'next/navigation';
import { getUser } from '@/lib/auth';
import { AuthForm } from './forms';

export type AuthProps = { searchParams: Promise<{ next?: string | string[] }> };

/** Solo rutas propias: evita que un enlace externo use `next` para sacar a la gente de la tienda. */
function safeNext(n: unknown) {
  return typeof n === 'string' && /^\/[a-zA-Z0-9]/.test(n) ? n : '/cuenta';
}

export async function AuthPage({ mode, searchParams }: AuthProps & { mode: 'entrar' | 'registro' }) {
  const next = safeNext((await searchParams).next);
  if (await getUser()) redirect(next);
  const other = mode === 'entrar' ? 'registro' : 'entrar';
  return (
    <div className="wrap">
      <div className="narrow stack">
        <h1>{mode === 'entrar' ? 'Entrar' : 'Crear cuenta'}</h1>
        <p>{mode === 'entrar' ? 'Entra para comprar y ver tus pedidos.' : 'Tus compras quedarán guardadas en tu cuenta.'}</p>
        <AuthForm mode={mode} next={next} />
        <p>
          {mode === 'entrar' ? '¿Aún no tienes cuenta? ' : '¿Ya tienes cuenta? '}
          <Link className="link" href={`/${other}?next=${encodeURIComponent(next)}`}>{mode === 'entrar' ? 'Crear cuenta' : 'Entrar'}</Link>
        </p>
      </div>
    </div>
  );
}
