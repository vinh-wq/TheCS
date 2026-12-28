import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="wrap">
      <h1>Esta página no existe</h1>
      <p className="lead">Puede que la prenda ya no esté a la venta o que el enlace esté mal escrito.</p>
      <p style={{ marginTop: '1.5rem' }}><Link className="btn" href="/tienda">Ir a la tienda</Link></p>
    </div>
  );
}
