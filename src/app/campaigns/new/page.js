import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import AppHeader from '@/components/AppHeader';
import CampaignForm from './CampaignForm';

export default async function NewCampaignPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  return (
    <main className="min-h-screen bg-slate-100">
      <AppHeader email={user?.email} />

      <section className="mx-auto max-w-3xl p-8">
        <Link href="/campaigns" className="text-sm text-blue-600 hover:underline">
          ← Volver a campañas
        </Link>

        <h2 className="mt-3 text-2xl font-bold text-slate-900">Nueva campaña</h2>

        <CampaignForm />
      </section>
    </main>
  );
}