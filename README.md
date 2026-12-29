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

## Catálogo beta

La migración `drizzle/0002_catalogo_beta.sql` carga 41 prendas de muestra. Las fotos (`public/catalogo`, y `public/prendas` para el menú) vienen de Unsplash y Pexels, con licencia gratuita para uso comercial. Los precios y las existencias son inventados.

- Cada foto propia tiene dos tamaños: `nombre-1.webp` (960 × 1200) y `nombre-1-s.webp` (480 × 600).
- En el panel se suben hasta 10 fotos por prenda; la primera es la portada. Se reducen, se guardan en la tabla `photo` de la base de datos y se sirven en `/fotos/`. Las que ningún producto usa se borran solas un día después, al guardar cualquier producto.
- Cuando estén los productos reales, cambia `CATALOG_BETA` a `false` en `src/lib/config.ts` para quitar el aviso.

## Correos

La tienda envía la bienvenida al registrarse y el enlace para recuperar la contraseña. Usa SMTP: con Gmail bastan `SMTP_USER` (la dirección) y `SMTP_PASS` (una contraseña de aplicación, no la normal). Sin esas variables, en producción no sale ningún correo y `/recuperar` lo avisa; en desarrollo se guardan en `.data/correos`.
