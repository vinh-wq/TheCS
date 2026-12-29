import 'server-only';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import nodemailer from 'nodemailer';
import { BRAND } from './config';

const { SMTP_HOST = 'smtp.gmail.com', SMTP_PORT = '465', SMTP_USER, SMTP_PASS, MAIL_FROM } = process.env;
const ready = !!(SMTP_USER && SMTP_PASS);
const dev = process.env.NODE_ENV !== 'production';

/** En tu equipo, sin SMTP, los correos no se envían: se guardan en .data/correos para poder verlos. */
export const mailReady = ready || dev;

type Mail = { to: string; subject: string; title: string; lines: string[]; button: { text: string; url: string }; note: string };

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const text = (m: Mail) => [m.title, ...m.lines, `${m.button.text}: ${m.button.url}`, m.note, BRAND].join('\n\n');
const html = (m: Mail) => `<!doctype html>
<html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><meta name="color-scheme" content="dark"><title>${esc(m.subject)}</title></head>
<body style="margin:0;background:#08090b">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" bgcolor="#08090b"><tr><td align="center" style="padding:32px 16px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:520px;font-family:Arial,Helvetica,sans-serif;color:#efe9dc;font-size:16px;line-height:1.55">
<tr><td style="font-family:Georgia,serif;font-size:24px;padding-bottom:20px;border-bottom:3px solid #c8a96a">${esc(BRAND)}</td></tr>
<tr><td style="padding:32px 0 8px;font-family:Georgia,serif;font-size:30px;line-height:1.15">${esc(m.title)}</td></tr>
${m.lines.map((l) => `<tr><td style="padding:8px 0">${esc(l)}</td></tr>`).join('\n')}
<tr><td style="padding:24px 0"><a href="${esc(m.button.url)}" style="display:inline-block;padding:14px 24px;background:#c8a96a;color:#08090b;font-weight:bold;text-decoration:none;border-radius:4px">${esc(m.button.text)}</a></td></tr>
<tr><td style="padding-top:16px;border-top:1px solid #2f2b22;color:#a5a39d;font-size:14px">${esc(m.note)}</td></tr>
</table></td></tr></table></body></html>`;

/** Nunca lanza: si el correo falla, la cuenta o la solicitud siguen adelante y el error queda en los registros. */
async function send(m: Mail) {
  try {
    if (ready) {
      const port = Number(SMTP_PORT);
      const transport = nodemailer.createTransport({
        host: SMTP_HOST, port, secure: port === 465, requireTLS: port !== 465,
        auth: { user: SMTP_USER, pass: SMTP_PASS }, connectionTimeout: 10_000, socketTimeout: 15_000,
      });
      await transport.sendMail({ from: { name: BRAND, address: MAIL_FROM || SMTP_USER! }, to: { name: '', address: m.to }, subject: m.subject, text: text(m), html: html(m) });
    } else if (dev) {
      const dir = path.join(process.cwd(), '.data', 'correos');
      await mkdir(dir, { recursive: true });
      await writeFile(path.join(dir, `${Date.now()}.html`), `<!-- Para: ${m.to} | Asunto: ${m.subject} -->\n${html(m)}`);
    } else {
      console.warn('Correo no enviado: faltan SMTP_USER y SMTP_PASS');
    }
  } catch (e) {
    console.error('No se pudo enviar el correo:', (e as { code?: string }).code ?? 'error', (e as { responseCode?: number }).responseCode ?? '');
  }
}

/** Solo letras: así nadie usa el campo del nombre para mandar enlaces o anuncios a otra persona. */
const first = (name: string) => name.replace(/[^\p{L}\p{M}\s'-]/gu, ' ').trim().split(/\s+/)[0]?.slice(0, 30) ?? '';

export const sendWelcome = (u: { email: string; name: string }, site: string) => send({
  to: u.email,
  subject: `Gracias por registrarte en ${BRAND}`,
  title: `Gracias por registrarte${first(u.name) ? `, ${first(u.name)}` : ''}`,
  lines: ['Tu cuenta ya está lista. Desde ella puedes comprar y seguir el estado de tus pedidos.'],
  button: { text: 'Ver el catálogo', url: `${site}/tienda` },
  note: 'Recibes este correo porque alguien creó una cuenta con esta dirección. Si no fuiste tú, puedes ignorarlo.',
});

export const sendReset = (u: { email: string }, site: string, token: string) => send({
  to: u.email,
  subject: 'Cambia tu contraseña',
  title: 'Cambia tu contraseña',
  lines: ['Recibimos una solicitud para cambiar la contraseña de tu cuenta. Pulsa el botón para elegir una nueva.', 'El enlace funciona una sola vez y vence en 1 hora.'],
  button: { text: 'Elegir contraseña nueva', url: `${site}/restablecer?token=${encodeURIComponent(token)}` },
  note: 'Si no lo pediste, ignora este correo: tu contraseña sigue siendo la misma.',
});
