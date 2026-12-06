import { createClient } from '@/lib/supabase/server';
import { logout } from './login/actions';

export default async function Home() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  return (
    <main className="min-h-screen bg-slate-100">
      <header className="flex items-center justify-between bg-slate-900 px-8 py-4 text-white">
        <h1 className="text-xl font-bold">MailFlow</h1>

        <div className="flex items-center gap-4 text-sm">
          <span className="text-slate-300">{user?.email}</span>
          <form action={logout}>
            <button className="rounded-lg border border-white/30 px-3 py-1.5 hover:bg-white/10">
              Cerrar sesión
            </button>
          </form>
        </div>
      </header>

      <section className="p-8">
        <h2 className="text-2xl font-bold text-slate-900">Bienvenido</h2>
        <p className="mt-2 text-slate-600">
          Aquí irán tus contactos y campañas.
        </p>
      </section>
    </main>
  );
}