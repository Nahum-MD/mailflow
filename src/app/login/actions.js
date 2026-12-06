'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';

function translateError(message = '') {
  if (message.includes('Invalid login credentials'))
    return 'Correo o contraseña incorrectos.';
  if (message.includes('already registered'))
    return 'Ese correo ya tiene una cuenta. Inicia sesión.';
  if (message.includes('Password should be'))
    return 'La contraseña debe tener al menos 6 caracteres.';
  if (message.includes('valid email') || message.includes('invalid format'))
    return 'Escribe un correo válido.';
  return 'Ocurrió un error. Intenta de nuevo.';
}

export async function authenticate(previousState, formData) {
  const email = String(formData.get('email') || '').trim();
  const password = String(formData.get('password') || '');
  const mode = formData.get('mode');

  if (!email || !password) {
    return { error: 'Escribe tu correo y tu contraseña.' };
  }

  const supabase = await createClient();

  const { error } =
    mode === 'signup'
      ? await supabase.auth.signUp({ email, password })
      : await supabase.auth.signInWithPassword({ email, password });

  if (error) {
    return { error: translateError(error.message) };
  }

  revalidatePath('/', 'layout');
  redirect('/');
}

export async function logout() {
  const supabase = await createClient();
  await supabase.auth.signOut();

  revalidatePath('/', 'layout');
  redirect('/login');
}