import { sql } from 'drizzle-orm';
import { bigint, boolean, customType, index, integer, pgEnum, pgTable, text, timestamp, unique } from 'drizzle-orm/pg-core';

const created = () => timestamp('created_at', { withTimezone: true }).notNull().defaultNow();
const updated = () => timestamp('updated_at', { withTimezone: true }).notNull().defaultNow();
const id = () => integer('id').primaryKey().generatedAlwaysAsIdentity();

/* ---------- Cuentas (tablas de Better Auth) ---------- */
export const user = pgTable('user', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  email: text('email').notNull().unique(),
  emailVerified: boolean('email_verified').notNull().default(false),
  image: text('image'),
  phone: text('phone'),
  role: text('role').notNull().default('cliente'),
  blocked: boolean('blocked').notNull().default(false),
  createdAt: created(),
  updatedAt: updated(),
});

export const session = pgTable('session', {
  id: text('id').primaryKey(),
  token: text('token').notNull().unique(),
  userId: text('user_id').notNull().references(() => user.id, { onDelete: 'cascade' }),
  expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
  ipAddress: text('ip_address'),
  userAgent: text('user_agent'),
  createdAt: created(),
  updatedAt: updated(),
}, (t) => [index('session_user_idx').on(t.userId)]);

export const account = pgTable('account', {
  id: text('id').primaryKey(),
  accountId: text('account_id').notNull(),
  providerId: text('provider_id').notNull(),
  userId: text('user_id').notNull().references(() => user.id, { onDelete: 'cascade' }),
  accessToken: text('access_token'),
  refreshToken: text('refresh_token'),
  idToken: text('id_token'),
  accessTokenExpiresAt: timestamp('access_token_expires_at', { withTimezone: true }),
  refreshTokenExpiresAt: timestamp('refresh_token_expires_at', { withTimezone: true }),
  scope: text('scope'),
  password: text('password'),
  createdAt: created(),
  updatedAt: updated(),
}, (t) => [index('account_user_idx').on(t.userId)]);

export const verification = pgTable('verification', {
  id: text('id').primaryKey(),
  identifier: text('identifier').notNull(),
  value: text('value').notNull(),
  expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
  createdAt: created(),
  updatedAt: updated(),
});

export const rateLimit = pgTable('rate_limit', {
  id: text('id').primaryKey(),
  key: text('key').notNull().unique(),
  count: integer('count').notNull(),
  lastRequest: bigint('last_request', { mode: 'number' }).notNull(),
});

/* ---------- Catálogo. Todos los importes van en centavos de dólar ---------- */
export const product = pgTable('product', {
  id: id(),
  slug: text('slug').notNull().unique(),
  name: text('name').notNull(),
  description: text('description').notNull().default(''),
  category: text('category').notNull(),
  priceCents: integer('price_cents').notNull(),
  badge: text('badge').notNull().default(''),
  color: text('color').notNull().default('#1f2430'),
  backdrop: text('backdrop').notNull().default('#23262c'),
  // Portada y resto de fotos, en el orden en que se muestran
  imageUrl: text('image_url'),
  photos: text('photos').array().notNull().default(sql`'{}'::text[]`),
  active: boolean('active').notNull().default(true),
  createdAt: created(),
});

const bytea = customType<{ data: Buffer; driverData: Uint8Array }>({ dataType: () => 'bytea' });

/** Fotos subidas desde el panel, ya reducidas. Se sirven en /fotos/<id>.webp */
export const photo = pgTable('photo', {
  id: text('id').primaryKey(),
  full: bytea('full').notNull(),
  small: bytea('small').notNull(),
  createdAt: created(),
});

export const variant = pgTable('variant', {
  id: id(),
  productId: integer('product_id').notNull().references(() => product.id, { onDelete: 'cascade' }),
  size: text('size').notNull(),
  stock: integer('stock').notNull().default(0),
}, (t) => [unique('variant_product_size').on(t.productId, t.size)]);

/* ---------- Pedidos ---------- */
export const orderStatus = pgEnum('order_status', ['pendiente', 'pagado', 'preparando', 'enviado', 'entregado', 'cancelado']);

export const order = pgTable('order', {
  id: id(),
  code: text('code').notNull().unique(),
  userId: text('user_id').notNull().references(() => user.id),
  status: orderStatus('status').notNull().default('pendiente'),
  name: text('name').notNull(),
  phone: text('phone').notNull(),
  department: text('department').notNull(),
  municipality: text('municipality').notNull(),
  address: text('address').notNull(),
  notes: text('notes').notNull().default(''),
  totalCents: integer('total_cents').notNull(),
  paymentMethod: text('payment_method'),
  // true mientras el pago venga del modo beta: no entró dinero real
  paymentTest: boolean('payment_test').notNull().default(false),
  paidAt: timestamp('paid_at', { withTimezone: true }),
  createdAt: created(),
}, (t) => [index('order_user_idx').on(t.userId), index('order_status_idx').on(t.status)]);

export const orderItem = pgTable('order_item', {
  id: id(),
  orderId: integer('order_id').notNull().references(() => order.id, { onDelete: 'cascade' }),
  // Nombre, talla y precio se copian para que el pedido no cambie si luego se edita el producto
  variantId: integer('variant_id').references(() => variant.id, { onDelete: 'set null' }),
  name: text('name').notNull(),
  size: text('size').notNull(),
  unitCents: integer('unit_cents').notNull(),
  qty: integer('qty').notNull(),
}, (t) => [index('order_item_order_idx').on(t.orderId)]);
