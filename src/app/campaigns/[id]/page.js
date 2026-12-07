import Link from 'next/link';
import { notFound } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import AppHeader from '@/components/AppHeader';
import { deleteCampaign } from '../actions';
import SendPanel from './SendPanel';
import { isOwner } from '@/lib/resend';

export default async function CampaignDetailPage({ params }) {
  const { id } = await params;
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: campaign } = await supabase
    .from('campaigns')
    .select('id, name, subject, html, status, sent_at')
    .eq('id', id)
    .maybeSingle();

  if (!campaign) notFound();

  const { data: sends } = await supabase
    .from('sends')
    .select('id, email, status, error, created_at')
    .eq('campaign_id', id)
    .order('created_at');

  const isSent = campaign.status === 'sent';
  const canSend = isOwner(user?.email);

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
            {isSent && (
              <p className="mt-1 text-sm text-green-700">
                Enviada el {new Date(campaign.sent_at).toLocaleString('es-MX')}
              </p>
            )}
          </div>

          <form action={deleteCampaign}>
            <input type="hidden" name="id" value={campaign.id} />
            <button className="rounded-lg border border-red-200 px-4 py-2 text-sm font-semibold text-red-600 hover:bg-red-50">
              Eliminar campaña
            </button>
          </form>
        </div>

        <SendPanel campaignId={campaign.id} isSent={isSent} canSend={canSend} />

        {sends?.length > 0 && (
          <>
            <h3 className="mt-8 font-semibold text-slate-900">Registro de envíos</h3>

            <div className="mt-3 overflow-hidden rounded-xl bg-white shadow-sm ring-1 ring-slate-200">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-slate-500">
                  <tr>
                    <th className="px-4 py-3 font-medium">Correo</th>
                    <th className="px-4 py-3 font-medium">Estado</th>
                    <th className="px-4 py-3 font-medium">Detalle</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {sends.map((send) => (
                    <tr key={send.id}>
                      <td className="px-4 py-3 text-slate-900">{send.email}</td>
                      <td className="px-4 py-3">
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                            send.status === 'sent'
                              ? 'bg-green-100 text-green-800'
                              : 'bg-red-100 text-red-800'
                          }`}
                        >
                          {send.status === 'sent' ? 'Enviado' : 'Error'}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-slate-500">{send.error || '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}

        <h3 className="mt-8 font-semibold text-slate-900">Vista previa</h3>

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