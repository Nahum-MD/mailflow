import Link from 'next/link';
import { notFound } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import AppHeader from '@/components/AppHeader';
import { deleteCampaign } from '../actions';

export default async function CampaignDetailPage({ params }) {
  // En Next.js 16, params llega como promesa
  const { id } = await params;

  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: campaign } = await supabase
    .from('campaigns')
    .select('id, name, subject, html, status, created_at')
    .eq('id', id)
    .maybeSingle();

  // Si no existe, o es de otro usuario (RLS no la devuelve), muestra 404
  if (!campaign) notFound();

  return (
    <main className="min-h-screen bg-slate-100">
      <AppHeader email={user?.email} />

      <section className="mx-auto max-w-4xl p-8">
        <Link href="/campaigns" className="text-sm text-blue-600 hover:underline">
          ← Volver a campañas
        </Link>

        <div className="mt-3 flex flex-wrap items-start justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold text-slate-900">{campaign.name}</h2>
            <p className="mt-1 text-slate-600">
              <span className="font-medium">Asunto:</span> {campaign.subject}
            </p>
          </div>

          <form action={deleteCampaign}>
            <input type="hidden" name="id" value={campaign.id} />
            <button className="rounded-lg border border-red-200 px-4 py-2 text-sm font-semibold text-red-600 hover:bg-red-50">
              Eliminar campaña
            </button>
          </form>
        </div>

        <h3 className="mt-8 font-semibold text-slate-900">Vista previa</h3>

        {/* sandbox sin permisos: el HTML no puede ejecutar scripts */}
        <iframe
          title={`Vista previa de ${campaign.name}`}
          srcDoc={campaign.html}
          sandbox=""
          className="mt-3 h-[700px] w-full rounded-xl bg-white shadow-sm ring-1 ring-slate-200"
        />
      </section>
    </main>
  );
}