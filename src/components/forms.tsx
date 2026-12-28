'use client';

import { useRouter } from 'next/navigation';
import { startTransition, useActionState, useState } from 'react';
import { emptyCart, type FormState } from '@/app/actions';
import { authClient, authError } from '@/lib/auth-client';

type Action = (s: FormState, f: FormData) => Promise<FormState>;

/** Formulario que muestra el resultado y conserva lo escrito si hay un error. */
export function ActionForm({ action, submit, children, className, tone, confirm }: {
  action: Action; submit?: string; children?: React.ReactNode; className?: string; tone?: 'quiet'; confirm?: string;
}) {
  const [state, run, busy] = useActionState(action, {});
  return (
    <form
      className={className}
      onSubmit={(e) => {
        e.preventDefault();
        if (busy || (confirm && !window.confirm(confirm))) return;
        const data = new FormData(e.currentTarget, (e.nativeEvent as SubmitEvent).submitter);
        startTransition(() => run(data));
      }}
    >
      <fieldset disabled={busy}>{children}
        {submit && <button className={tone === 'quiet' ? 'link' : 'btn'}>{busy ? 'Un momento…' : submit}</button>}
      </fieldset>
      {state.error && <p className="msg bad" role="alert">{state.error}</p>}
      {state.ok && <p className="msg good" role="status">{state.ok}</p>}
    </form>
  );
}

export function AuthForm({ mode, next }: { mode: 'entrar' | 'registro'; next: string }) {
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const email = String(f.get('email')).trim();
    const password = String(f.get('password'));
    setBusy(true);
    setError('');
    const { error } = mode === 'entrar'
      ? await authClient.signIn.email({ email, password })
      : await authClient.signUp.email({ email, password, name: String(f.get('name')).trim() });
    if (error) {
      setError(authError(error));
      setBusy(false);
      return;
    }
    // Carga completa para que la cabecera refleje la sesión nueva
    window.location.assign(next);
  }
  return (
    <form onSubmit={onSubmit} className="stack">
      {mode === 'registro' && <label>Nombre<input name="name" required minLength={2} maxLength={100} autoComplete="name" /></label>}
      <label>Correo<input name="email" type="email" required autoComplete="email" /></label>
      <label>Contraseña<input name="password" type="password" required minLength={mode === 'registro' ? 8 : 1} maxLength={128} autoComplete={mode === 'registro' ? 'new-password' : 'current-password'} aria-describedby={mode === 'registro' ? 'pw' : undefined} /></label>
      {mode === 'registro' && <p id="pw" className="hint">Mínimo 8 caracteres.</p>}
      <button className="btn" disabled={busy}>{busy ? 'Un momento…' : mode === 'entrar' ? 'Entrar' : 'Crear cuenta'}</button>
      {error && <p className="msg bad" role="alert">{error}</p>}
    </form>
  );
}

export function PasswordForm() {
  const [msg, setMsg] = useState<FormState>({});
  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const f = new FormData(form);
    const { error } = await authClient.changePassword({
      currentPassword: String(f.get('current')), newPassword: String(f.get('fresh')), revokeOtherSessions: true,
    });
    if (error) return setMsg({ error: authError(error) });
    form.reset();
    setMsg({ ok: 'Contraseña cambiada. Se cerraron tus otras sesiones.' });
  }
  return (
    <form onSubmit={onSubmit} className="stack">
      <label>Contraseña actual<input name="current" type="password" required autoComplete="current-password" /></label>
      <label>Contraseña nueva<input name="fresh" type="password" required minLength={8} maxLength={128} autoComplete="new-password" /></label>
      <button className="btn">Cambiar contraseña</button>
      {msg.error && <p className="msg bad" role="alert">{msg.error}</p>}
      {msg.ok && <p className="msg good" role="status">{msg.ok}</p>}
    </form>
  );
}

export function SignOut() {
  const router = useRouter();
  return (
    <button
      className="link"
      onClick={async () => {
        await authClient.signOut();
        await emptyCart();
        router.push('/');
        router.refresh();
      }}
    >
      Cerrar sesión
    </button>
  );
}

export function SizeRows({ initial }: { initial: { size: string; stock: number }[] }) {
  const [rows, setRows] = useState(initial.length ? initial : [{ size: '', stock: 0 }]);
  return (
    <div className="stack">
      {rows.map((r, i) => (
        <div className="pair" key={i}>
          <label>Talla<input name="size" defaultValue={r.size} maxLength={20} /></label>
          <label>Unidades<input name="stock" type="number" min={0} max={100000} defaultValue={r.stock} /></label>
        </div>
      ))}
      <button type="button" className="link" onClick={() => setRows([...rows, { size: '', stock: 0 }])}>Añadir otra talla</button>
    </div>
  );
}
