# The Classic Style

Tienda web con cuentas de cliente, pedidos, panel de administración y pago con Wompi en modo beta.

**Tecnologías:** Next.js y React con TypeScript, PostgreSQL con Drizzle, y Better Auth para las cuentas.

## Usarla en tu equipo

1. Instala [Node.js](https://nodejs.org) 24 o superior.
2. Copia `.env.example` como `.env.local` y rellena `BETTER_AUTH_SECRET`, `ADMIN_EMAIL` y `ADMIN_PASSWORD`.
3. Ejecuta `npm install` y después `npm run dev`.
4. Abre http://localhost:3000. El panel está en `/admin`.

Sin `DATABASE_URL`, los datos se guardan en la carpeta `.data/`. Bórrala para empezar de cero.

## Publicarla en Vercel

1. Crea una base de datos Postgres (Neon y Supabase tienen plan gratuito).
2. En Vercel añade `DATABASE_URL`, `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL` (la dirección pública), `ADMIN_EMAIL` y `ADMIN_PASSWORD`.
3. Sube los cambios. Al desplegar, `vercel-build` prepara la base de datos y compila la tienda.

## Cambiar la base de datos

Edita `src/db/schema.ts`, ejecuta `npm run db:generate` y sube la carpeta `drizzle/`.

## Activar Wompi

Los botones de pago son una simulación: `approveTestPayment` en `src/lib/orders.ts` marca el pedido como pagado sin cobrar. **No vendas de verdad hasta sustituirlo.** Cuando tengas cuenta de Wompi El Salvador ([documentación](https://docs.wompi.sv)):

1. Guarda el App ID y el API Secret como variables de entorno del servidor.
2. En `payTest` (`src/app/actions.ts`), pide un token a `https://id.wompi.sv/connect/token`, crea un `EnlacePago` con el código y el total del pedido, y redirige a `urlEnlace`.
3. Añade una ruta para el webhook. Valida la cabecera `wompi_hash` (HMAC-SHA256 del cuerpo sin modificar, con el API Secret), comprueba el importe y marca el pedido como pagado solo desde ahí.
4. Elimina `approveTestPayment`.
