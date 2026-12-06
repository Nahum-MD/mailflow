import Link from 'next/link';
import { logout } from '@/app/login/actions';

export default function AppHeader({ email }) {
  return (
    <header className="flex flex-wrap items-center justify-between gap-4 bg-slate-900 px-8 py-4 text-white">
      <div className="flex items-center gap-8">
        <Link href="/" className="text-xl font-bold">
          MailFlow
        </Link>

        <nav className="flex gap-5 text-sm text-slate-300">
          <Link href="/contacts" className="hover:text-white">
            Contactos
          </Link>

          {/* NUEVO: enlace a Campañas */}
          <Link href="/campaigns" className="hover:text-white">
            Campañas
          </Link>
        </nav>
      </div>

      <div className="flex items-center gap-4 text-sm">
        <span className="text-slate-300">{email}</span>

        <form action={logout}>
          <button className="rounded-lg border border-white/30 px-3 py-1.5 hover:bg-white/10">
            Cerrar sesión
          </button>
        </form>
      </div>
    </header>
  );
}