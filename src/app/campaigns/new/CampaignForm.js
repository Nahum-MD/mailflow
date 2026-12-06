'use client';

import { useActionState, useState } from 'react';
import { createCampaign } from '../actions';

const inputClass =
  'mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100';

export default function CampaignForm() {
  const [state, formAction, isPending] = useActionState(createCampaign, null);
  const [html, setHtml] = useState('');

  async function handleFile(e) {
    const file = e.target.files?.[0];
    if (file) setHtml(await file.text());
  }

  return (
    <form
      action={formAction}
      className="mt-6 space-y-5 rounded-xl bg-white p-6 shadow-sm ring-1 ring-slate-200"
    >
      <label className="block text-sm font-medium text-slate-700">
        Nombre de la campaña
        <input name="name" required placeholder="Ej. Newsletter de enero" className={inputClass} />
      </label>

      <label className="block text-sm font-medium text-slate-700">
        Asunto del correo
        <input name="subject" required placeholder="Ej. Las novedades de este mes" className={inputClass} />
      </label>

      <label className="block text-sm font-medium text-slate-700">
        Subir archivo HTML (exportado de MailStudio)
        <input
          type="file"
          accept=".html,.htm,text/html"
          onChange={handleFile}
          className="mt-1 block w-full text-sm text-slate-600 file:mr-4 file:rounded-lg file:border-0 file:bg-slate-100 file:px-4 file:py-2 file:font-semibold hover:file:bg-slate-200"
        />
      </label>

      <label className="block text-sm font-medium text-slate-700">
        O pega el código HTML
        <textarea
          name="html"
          value={html}
          onChange={(e) => setHtml(e.target.value)}
          spellCheck={false}
          rows={12}
          placeholder="<!DOCTYPE html>..."
          className={`${inputClass} font-mono text-xs`}
        />
      </label>

      {state?.error && (
        <p role="alert" className="text-sm text-red-600">
          {state.error}
        </p>
      )}

      <button
        disabled={isPending}
        className="rounded-lg bg-blue-600 px-5 py-2 font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
      >
        {isPending ? 'Guardando...' : 'Crear campaña'}
      </button>
    </form>
  );
}