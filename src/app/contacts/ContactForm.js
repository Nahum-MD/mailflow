'use client';

import { useActionState, useEffect, useRef } from 'react';
import { addContact } from './actions';

export default function ContactForm() {
  const [state, formAction, isPending] = useActionState(addContact, null);
  const formRef = useRef(null);

  // Al guardar, limpia el formulario para agregar el siguiente
  useEffect(() => {
    if (state?.success) formRef.current?.reset();
  }, [state]);

  return (
    <form
      ref={formRef}
      action={formAction}
      className="rounded-xl bg-white p-6 shadow-sm ring-1 ring-slate-200"
    >
      <h3 className="font-semibold text-slate-900">Agregar contacto</h3>

      <div className="mt-4 flex flex-col gap-3 sm:flex-row">
        <input
          name="email"
          type="email"
          placeholder="correo@ejemplo.com"
          required
          className="flex-1 rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
        />

        <input
          name="name"
          placeholder="Nombre (opcional)"
          className="flex-1 rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
        />

        <button
          disabled={isPending}
          className="rounded-lg bg-blue-600 px-5 py-2 font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
        >
          {isPending ? 'Guardando...' : 'Agregar'}
        </button>
      </div>

      {state?.error && (
        <p role="alert" className="mt-3 text-sm text-red-600">
          {state.error}
        </p>
      )}

      {state?.success && (
        <p className="mt-3 text-sm text-green-700">Contacto agregado.</p>
      )}
    </form>
  );
}