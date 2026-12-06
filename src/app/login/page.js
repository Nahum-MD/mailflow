'use client';

import { useActionState } from 'react';
import { authenticate } from './actions';

export default function LoginPage() {
  const [state, formAction, isPending] = useActionState(authenticate, null);

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-100 px-4">
      <form
        action={formAction}
        className="w-full max-w-sm rounded-xl bg-white p-8 shadow-sm ring-1 ring-slate-200"
      >
        <h1 className="text-2xl font-bold text-slate-900">MailFlow</h1>
        <p className="mt-1 text-sm text-slate-500">
          Inicia sesión o crea tu cuenta.
        </p>

        <label className="mt-6 block text-sm font-medium text-slate-700">
          Correo
          <input
            name="email"
            type="email"
            autoComplete="email"
            required
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
          />
        </label>

        <label className="mt-4 block text-sm font-medium text-slate-700">
          Contraseña
          <input
            name="password"
            type="password"
            autoComplete="current-password"
            minLength={6}
            required
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
          />
        </label>

        {state?.error && (
          <p role="alert" className="mt-4 text-sm text-red-600">
            {state.error}
          </p>
        )}

        <div className="mt-6 flex flex-col gap-2">
          <button
            name="mode"
            value="login"
            disabled={isPending}
            className="rounded-lg bg-blue-600 px-4 py-2 font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
          >
            {isPending ? 'Entrando...' : 'Iniciar sesión'}
          </button>

          <button
            name="mode"
            value="signup"
            disabled={isPending}
            className="rounded-lg border border-slate-300 px-4 py-2 font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-60"
          >
            Crear cuenta
          </button>
        </div>
      </form>
    </main>
  );
}