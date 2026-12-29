import 'server-only';
import { betterAuth } from 'better-auth';
import { drizzleAdapter } from 'better-auth/adapters/drizzle';
import { APIError } from 'better-auth/api';
import { eq } from 'drizzle-orm';
import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { after } from 'next/server';
import { cache } from 'react';
import { getDb } from '@/db';
import * as schema from '@/db/schema';
import type { Db } from '@/db/setup';
import { sendReset, sendWelcome } from './mail';

const vercelUrl = process.env.VERCEL_PROJECT_PRODUCTION_URL;

const site = (process.env.BETTER_AUTH_URL || (vercelUrl ? `https://${vercelUrl}` : 'http://localhost:3000')).replace(/\/$/, '');

const create = (db: Db) =>
  betterAuth({
    database: drizzleAdapter(db, { provider: 'pg', schema }),
    baseURL: process.env.BETTER_AUTH_URL || (vercelUrl ? `https://${vercelUrl}` : undefined),
    emailAndPassword: {
      enabled: true,
      minPasswordLength: 8,
      resetPasswordTokenExpiresIn: 60 * 60,
      revokeSessionsOnPasswordReset: true,
      sendResetPassword: async ({ user, token }) => sendReset(user, site, token),
    },
    // Los correos salen después de responder: no hacen esperar ni delatan si una cuenta existe
    advanced: { backgroundTasks: { handler: (task) => after(() => task) } },
    user: {
      additionalFields: {
        // input: false impide que alguien se asigne el rol al registrarse
        role: { type: 'string', input: false, defaultValue: 'cliente' },
        blocked: { type: 'boolean', input: false, defaultValue: false },
        phone: { type: 'string', required: false, input: false },
      },
    },
    databaseHooks: {
      user: { create: { after: async (u) => after(() => sendWelcome(u, site)) } },
      session: {
        create: {
          before: async (s) => {
            const [u] = await db.select({ blocked: schema.user.blocked }).from(schema.user).where(eq(schema.user.id, s.userId));
            if (u?.blocked) throw new APIError('FORBIDDEN', { message: 'Cuenta bloqueada', code: 'ACCOUNT_BLOCKED' });
          },
        },
      },
    },
    rateLimit: { enabled: true, storage: 'database', window: 60, max: 100 },
  });

let instance: Promise<ReturnType<typeof create>> | undefined;
export function getAuth() {
  instance ??= getDb().then(create).catch((e) => {
    instance = undefined;
    throw e;
  });
  return instance;
}

export const getUser = cache(async () => {
  const h = await headers();
  const auth = await getAuth();
  const s = await auth.api.getSession({ headers: h });
  return s && !s.user.blocked ? s.user : null;
});

export async function requireUser(next = '/cuenta') {
  const u = await getUser();
  if (!u) redirect(`/entrar?next=${encodeURIComponent(next)}`);
  return u;
}

export async function requireAdmin() {
  const u = await requireUser('/admin');
  if (u.role !== 'admin') redirect('/cuenta');
  return u;
}
