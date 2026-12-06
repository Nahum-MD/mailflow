'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';

// Límite razonable para un email: los de MailStudio pesan unos 30 KB
const MAX_HTML_LENGTH = 500_000;

export async function createCampaign(previousState, formData) {
  const name = String(formData.get('name') || '').trim();
  const subject = String(formData.get('subject') || '').trim();
  const html = String(formData.get('html') || '').trim();

  if (!name || !subject) {
    return { error: 'El nombre y el asunto son obligatorios.' };
  }

  if (!html.includes('<')) {
    return { error: 'Pega el código HTML del email o sube un archivo .html.' };
  }

  if (html.length > MAX_HTML_LENGTH) {
    return { error: 'El HTML es demasiado grande (máximo 500 KB).' };
  }

  const supabase = await createClient();

  const { data, error } = await supabase
    .from('campaigns')
    .insert({ name, subject, html })
    .select('id')
    .single();

  if (error) {
    return { error: 'No se pudo guardar la campaña. Intenta de nuevo.' };
  }

  revalidatePath('/campaigns');
  redirect(`/campaigns/${data.id}`);
}

export async function deleteCampaign(formData) {
  const id = String(formData.get('id') || '');
  if (!id) return;

  const supabase = await createClient();
  await supabase.from('campaigns').delete().eq('id', id);

  revalidatePath('/campaigns');
  redirect('/campaigns');
}