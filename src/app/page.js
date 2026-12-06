import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import AppHeader from '@/components/AppHeader';

export default async function Home() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  return (
    <main className="min-h-screen bg-slate-100">
      <AppHeader email={user?.email} />

      <section className="p-8">
        <h2 className="text-2xl font-bold text-slate-900">Bienvenido</h2>
        <p className="mt-2 text-slate-600">
          Empieza agregando tus{' '}
          <Link href="/contacts" className="font-semibold text-blue-600 hover:underline">
            contactos
          </Link>
          .
        </p>
      </section>
    </main>
  );
}