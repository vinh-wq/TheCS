'use client';

import Link from 'next/link';
import { useState } from 'react';
import { authClient, authError } from '@/lib/auth-client';

type Mode = 'entrar' | 'registro';

export function PasswordField({ label, name, fresh, extra }: { label: string; name: string; fresh?: boolean; extra?: React.ReactNode }) {
  const [show, setShow] = useState(false);
  return (
    <div className="pass">
      <div className="split"><label htmlFor={name}>{label}</label>{extra}</div>
      <div>
        <input id={name} name={name} type={show ? 'text' : 'password'} required minLength={fresh ? 8 : 1} maxLength={128} autoComplete={fresh ? 'new-password' : 'current-password'} aria-describedby={fresh ? `${name}-h` : undefined} />
        <button type="button" aria-pressed={show} onClick={() => setShow(!show)}>{show ? 'Ocultar' : 'Mostrar'}</button>
      </div>
      {fresh && <p id={`${name}-h`} className="hint">Mínimo 8 caracteres.</p>}
    </div>
  );
}

/** Entrar y crear cuenta en la misma pantalla. El correo escrito se conserva al cambiar de una a otra. */
export function AuthPanel({ initial, next }: { initial: Mode; next: string }) {
  const [mode, setMode] = useState(initial);
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const isNew = mode === 'registro';

  function change(to: Mode) {
    setMode(to);
    setError('');
    window.history.replaceState(null, '', `/${to}?next=${encodeURIComponent(next)}`);
  }

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const password = String(f.get('password'));
    setBusy(true);
    setError('');
    const { error } = isNew
      ? await authClient.signUp.email({ email: email.trim(), password, name: String(f.get('name')).trim() })
      : await authClient.signIn.email({ email: email.trim(), password });
    if (error) {
      // Si ya tiene cuenta, se le lleva a entrar con su correo puesto
      if (error.code?.startsWith('USER_ALREADY_EXISTS')) change('entrar');
      setError(authError(error));
      setBusy(false);
      return;
    }
    // Carga completa para que la cabecera refleje la sesión nueva
    window.location.assign(next);
  }

  return (
    <>
      <h1>{isNew ? 'Crea tu cuenta' : 'Entra a tu cuenta'}</h1>
      <div className="tabs" role="group" aria-label="Elige una opción">
        <button type="button" aria-pressed={!isNew} onClick={() => change('entrar')}>Ya tengo cuenta</button>
        <button type="button" aria-pressed={isNew} onClick={() => change('registro')}>Soy nuevo</button>
      </div>
      <form key={mode} onSubmit={onSubmit} className="stack">
        {isNew && <label>Nombre<input name="name" required minLength={2} maxLength={100} autoComplete="name" /></label>}
        <label>Correo<input name="email" type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} /></label>
        <PasswordField label="Contraseña" name="password" fresh={isNew} extra={isNew ? null : <Link className="link" href="/recuperar">¿La olvidaste?</Link>} />
        <button className="btn" disabled={busy}>{busy ? 'Un momento…' : isNew ? 'Crear cuenta' : 'Entrar'}</button>
        {error && <p className="msg bad" role="alert">{error}</p>}
      </form>
    </>
  );
}

export function ForgotForm() {
  const [state, setState] = useState<{ sent?: string; error?: string; busy?: boolean }>({});
  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const email = String(new FormData(e.currentTarget).get('email')).trim();
    setState({ busy: true });
    const { error } = await authClient.requestPasswordReset({ email });
    setState(error ? { error: authError(error) } : { sent: email });
  }
  if (state.sent) {
    return (
      <>
        <h1>Revisa tu correo</h1>
        <p role="status">Si hay una cuenta con {state.sent}, en unos minutos te llegará un enlace para elegir una contraseña nueva. Vence en 1 hora.</p>
        <p className="hint">¿No lo ves? Mira en la carpeta de spam.</p>
        <p className="row"><button className="link" onClick={() => setState({})}>Probar con otro correo</button><Link className="link" href="/entrar">Volver a entrar</Link></p>
      </>
    );
  }
  return (
    <>
      <h1>Recupera tu contraseña</h1>
      <p>Escribe el correo de tu cuenta y te enviaremos un enlace para elegir una nueva.</p>
      <form onSubmit={onSubmit} className="stack">
        <label>Correo<input name="email" type="email" required autoComplete="email" /></label>
        <button className="btn" disabled={state.busy}>{state.busy ? 'Un momento…' : 'Enviar enlace'}</button>
        {state.error && <p className="msg bad" role="alert">{state.error}</p>}
      </form>
      <p><Link className="link" href="/entrar">Volver a entrar</Link></p>
    </>
  );
}

export function ResetForm({ token }: { token: string }) {
  const [state, setState] = useState<{ done?: boolean; error?: string; busy?: boolean; expired?: boolean }>({ expired: !token });
  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const newPassword = String(new FormData(e.currentTarget).get('password'));
    setState({ busy: true });
    const { error } = await authClient.resetPassword({ newPassword, token });
    if (!error) return setState({ done: true });
    setState(error.code === 'INVALID_TOKEN' ? { expired: true } : { error: authError(error) });
  }
  if (state.expired) {
    return (
      <>
        <h1>Este enlace ya no sirve</h1>
        <p>Los enlaces vencen en 1 hora y solo se usan una vez. Pide uno nuevo.</p>
        <p><Link className="btn" href="/recuperar">Pedir otro enlace</Link></p>
      </>
    );
  }
  if (state.done) {
    return (
      <>
        <h1>Contraseña cambiada</h1>
        <p role="status">Ya puedes entrar con tu contraseña nueva. Por seguridad, cerramos la sesión en todos tus dispositivos.</p>
        <p><Link className="btn" href="/entrar">Entrar</Link></p>
      </>
    );
  }
  return (
    <>
      <h1>Elige una contraseña nueva</h1>
      <form onSubmit={onSubmit} className="stack">
        <PasswordField label="Contraseña nueva" name="password" fresh />
        <button className="btn" disabled={state.busy}>{state.busy ? 'Un momento…' : 'Guardar contraseña'}</button>
        {state.error && <p className="msg bad" role="alert">{state.error}</p>}
      </form>
    </>
  );
}
