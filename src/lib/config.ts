export const BRAND = 'The Classic Style';

/** Muestra el aviso de catálogo de muestra. Cámbialo a false cuando estén los productos reales. */
export const CATALOG_BETA = true;

export const MAX_PHOTOS = 10;

/** Versión pequeña de las fotos propias (public/catalogo y las subidas al panel); las de otros sitios se usan tal cual. */
export const smallPhoto = (url: string) => (/^\/(catalogo|fotos)\/.+\.webp$/.test(url) ? url.replace(/\.webp$/, '-s.webp') : url);

export const CATEGORIES = {
  sudaderas: 'Sudaderas',
  camisetas: 'Camisetas',
  pantalones: 'Pantalones',
  chaquetas: 'Chaquetas',
  tenis: 'Tenis',
  accesorios: 'Accesorios',
} as const;
export type Category = keyof typeof CATEGORIES;

export const DEPARTMENTS = [
  'Ahuachapán', 'Cabañas', 'Chalatenango', 'Cuscatlán', 'La Libertad', 'La Paz', 'La Unión',
  'Morazán', 'San Miguel', 'San Salvador', 'San Vicente', 'Santa Ana', 'Sonsonate', 'Usulután',
] as const;

export const STATUS = {
  pendiente: 'Pendiente de pago',
  pagado: 'Pagado',
  preparando: 'En preparación',
  enviado: 'Enviado',
  entregado: 'Entregado',
  cancelado: 'Cancelado',
} as const;
export type Status = keyof typeof STATUS;

/** Formas de pago que ofrece Wompi El Salvador en sus enlaces de pago. */
export const PAYMENT_METHODS = {
  tarjeta: 'Tarjeta de crédito o débito',
  puntos: 'Puntos Agrícola',
  bitcoin: 'Bitcoin',
} as const;
export type PaymentMethod = keyof typeof PAYMENT_METHODS;

const usd = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });
export const money = (cents: number) => usd.format(cents / 100);

const day = new Intl.DateTimeFormat('es-SV', { dateStyle: 'medium', timeZone: 'America/El_Salvador' });
export const date = (d: Date) => day.format(d);

export function whatsapp(text: string) {
  const n = (process.env.WHATSAPP ?? '').replace(/\D/g, '');
  return n ? `https://wa.me/${n}?text=${encodeURIComponent(text)}` : null;
}
