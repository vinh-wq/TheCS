import Link from 'next/link';
import { listUsers } from '@/lib/admin';
import { requireAdmin } from '@/lib/auth';
import { date } from '@/lib/config';

export default async function Users({ searchParams }: { searchParams: Promise<{ q?: string | string[] }> }) {
  await requireAdmin();
  const { q } = await searchParams;
  const query = typeof q === 'string' ? q.trim().slice(0, 80) : '';
  const users = await listUsers(query);
  return (
    <>
      <h1>Usuarios</h1>
      <form className="search" role="search" style={{ marginTop: '1.25rem' }}>
        <input type="search" name="q" defaultValue={query} placeholder="Nombre o correo" aria-label="Buscar usuario" />
        <button className="btn">Buscar</button>
      </form>
      {users.length ? (
        <div className="scroll">
          <table>
            <thead><tr><th>Nombre</th><th>Correo</th><th>Acceso</th><th>Registro</th><th className="n">Pedidos</th></tr></thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id}>
                  <td><Link className="link" href={`/admin/usuarios/${u.id}`}>{u.name}</Link></td>
                  <td>{u.email}</td>
                  <td>{u.blocked ? 'Bloqueado' : u.role === 'admin' ? 'Administrador' : 'Cliente'}</td>
                  <td>{date(u.createdAt)}</td>
                  <td className="n">{u.orders}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : <p className="lead">Nadie coincide con esa búsqueda.</p>}
    </>
  );
}
