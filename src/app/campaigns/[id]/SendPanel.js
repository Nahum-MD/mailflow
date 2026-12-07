'use client';

import { useActionState } from 'react';
import { sendCampaign, sendTest } from './send-actions';

function Message({ state }) {
  if (state?.error) {
    return <p role="alert" className="mt-2 text-sm text-red-600">{state.error}</p>;
  }
  if (state?.success) {
    return <p className="mt-2 text-sm text-green-700">{state.success}</p>;
  }
  return null;
}

export default function SendPanel({ campaignId, isSent, canSend }) {
  const [testState, testAction, isTesting] = useActionState(sendTest, null);
  const [sendState, sendAction, isSending] = useActionState(sendCampaign, null);

  if (!canSend) {
    return (
      <div className="mt-6 rounded-xl bg-amber-50 p-5 ring-1 ring-amber-200">
        <p className="font-semibold text-amber-900">Envío deshabilitado en la demo</p>
        <p className="mt-1 text-sm text-amber-800">
          Puedes crear contactos y campañas, y revisar la vista previa. El envío
          real de correos está reservado a la cuenta del autor para proteger la
          cuota del servicio.
        </p>
      </div>
    );
  }

  function confirmSend(e) {
    if (!window.confirm('¿Enviar esta campaña a todos tus contactos? No se puede deshacer.')) {
      e.preventDefault();
    }
  }

  return (
    <div className="mt-6 grid gap-4 sm:grid-cols-2">
      <form action={testAction} className="rounded-xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
        <input type="hidden" name="id" value={campaignId} />
        <p className="font-semibold text-slate-900">Enviar prueba</p>
        <p className="mt-1 text-sm text-slate-500">Llega solo a tu correo.</p>

        <button
          disabled={isTesting}
          className="mt-3 rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-60"
        >
          {isTesting ? 'Enviando...' : 'Enviar prueba'}
        </button>

        <Message state={testState} />
      </form>

      <form
        action={sendAction}
        onSubmit={confirmSend}
        className="rounded-xl bg-white p-5 shadow-sm ring-1 ring-slate-200"
      >
        <input type="hidden" name="id" value={campaignId} />
        <p className="font-semibold text-slate-900">Enviar campaña</p>
        <p className="mt-1 text-sm text-slate-500">A todos tus contactos.</p>

        <button
          disabled={isSending || isSent}
          className="mt-3 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
        >
          {isSent ? 'Ya enviada' : isSending ? 'Enviando...' : 'Enviar a todos'}
        </button>

        <Message state={sendState} />
      </form>
    </div>
  );
}