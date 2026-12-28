import { createAuthClient } from 'better-auth/react';

export const authClient = createAuthClient();

const messages: Record<string, string> = {
  INVALID_EMAIL_OR_PASSWORD: 'El correo o la contraseña no coinciden.',
  USER_ALREADY_EXISTS: 'Ya hay una cuenta con ese correo. Prueba a entrar.',
  USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL: 'Ya hay una cuenta con ese correo. Prueba a entrar.',
  INVALID_EMAIL: 'Revisa el correo, no parece válido.',
  INVALID_PASSWORD: 'La contraseña actual no es correcta.',
  PASSWORD_TOO_SHORT: 'La contraseña debe tener al menos 8 caracteres.',
  ACCOUNT_BLOCKED: 'Esta cuenta está bloqueada. Escríbenos para revisarla.',
};

export function authError(e: { code?: string; status?: number }) {
  if (e.status === 429) return 'Demasiados intentos. Espera un minuto y vuelve a probar.';
  return messages[e.code ?? ''] ?? 'No se pudo completar. Inténtalo de nuevo.';
}
