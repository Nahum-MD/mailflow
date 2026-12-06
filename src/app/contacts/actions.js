'use server';

import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function addContact(previousState, formData) {
  const email = String(formData.get('email') || '').trim().toLowerCase();
  const name = String(formData.get('name') || '').trim();

  if (!EMAIL_REGEX.test(email)) {
    return { error: 'Escribe un correo válido.' };
  }

  const supabase = await createClient();

  // user_id no se manda: la base de datos lo llena con el usuario de la sesión
  const { error } = await supabase
    .from('contacts')
    .insert({ email, name: name || null });

  if (error) {
    // 23505 = violación de la regla unique (user_id, email)
    if (error.code === '23505') {
      return { error: 'Ese correo ya está en tus contactos.' };
    }

    return { error: 'No se pudo guardar el contacto. Intenta de nuevo.' };
  }

  revalidatePath('/contacts');

  return { success: true, savedAt: Date.now() };
}

export async function deleteContact(formData) {
  const id = String(formData.get('id') || '');
  if (!id) return;

  const supabase = await createClient();

  // RLS garantiza que solo se puede borrar un contacto propio
  await supabase.from('contacts').delete().eq('id', id);

  revalidatePath('/contacts');
}