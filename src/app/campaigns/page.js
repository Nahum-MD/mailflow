import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import AppHeader from '@/components/AppHeader';

const STATUS_LABELS = {
  draft: { text: 'Borrador', className: 'bg-amber-100 text-amber-800' },
  sent: { text: 'Enviada', className: 'bg-green-100 text-green-800' },
};

export default async function CampaignsPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  // No traemos el HTML aquí: puede ser pesado y la lista no lo necesita
  const { data: campaigns } = await supabase
    .from('campaigns')
    .select('id, name, subject, status, created_at')
    .order('created_at', { ascending: false });

  return (
    <main className="min-h-screen bg-slate-100">
      <AppHeader email={user?.email} />

      <section className="mx-auto max-w-4xl p-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold text-slate-900">Campañas</h2>
            <p className="mt-1 text-slate-600">
              {campaigns?.length ?? 0} campañas creadas.
            </p>
          </div>

          <Link
            href="/campaigns/new"
            className="rounded-lg bg-blue-600 px-5 py-2 font-semibold text-white hover:bg-blue-700"
          >
            + Nueva campaña
          </Link>
        </div>

        {!campaigns?.length ? (
          <p className="mt-10 text-center text-slate-500">
            Aún no tienes campañas. Crea la primera con el HTML de MailStudio.
          </p>
        ) : (
          <ul className="mt-6 divide-y divide-slate-100 overflow-hidden rounded-xl bg-white shadow-sm ring-1 ring-slate-200">
            {campaigns.map((campaign) => {
              const status = STATUS_LABELS[campaign.status] ?? STATUS_LABELS.draft;

              return (
                <li key={campaign.id}>
                  <Link
                    href={`/campaigns/${campaign.id}`}
                    className="flex items-center justify-between gap-4 px-5 py-4 hover:bg-slate-50"
                  >
                    <div>
                      <p className="font-semibold text-slate-900">{campaign.name}</p>
                      <p className="text-sm text-slate-500">{campaign.subject}</p>
                    </div>

                    <span
                      className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold ${status.className}`}
                    >
                      {status.text}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </main>
  );
}