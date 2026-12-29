import { redirect } from 'next/navigation';
import { getUser } from '@/lib/auth';
import { AuthPanel } from './auth-panel';
import { Garment } from './garment';

export type AuthProps = { searchParams: Promise<{ next?: string | string[] }> };

/** Solo rutas propias: evita que un enlace externo use `next` para sacar a la gente de la tienda. */
function safeNext(n: unknown) {
  return typeof n === 'string' && /^\/[a-zA-Z0-9]/.test(n) ? n : '/cuenta';
}

export async function AuthPage({ mode, searchParams }: AuthProps & { mode: 'entrar' | 'registro' }) {
  const next = safeNext((await searchParams).next);
  if (await getUser()) redirect(next);
  return <AuthShell><AuthPanel initial={mode} next={next} /></AuthShell>;
}

/** Marco común de entrar, crear cuenta y recuperar contraseña. */
export function AuthShell({ children }: { children: React.ReactNode }) {
  return (
    <section className="auth">
      <div className="auth__g" aria-hidden="true">
        {['chaquetas', 'sudaderas'].map((c) => <Garment key={c} p={{ name: '', category: c }} eager hang />)}
      </div>
      <div className="auth__f stack">{children}</div>
    </section>
  );
}
