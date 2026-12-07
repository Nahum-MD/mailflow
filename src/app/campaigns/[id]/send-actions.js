'use server';

import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';
import { FROM, getResend, isOwner, personalize, sleep } from '@/lib/resend';


// Límite por envío: mantiene la función rápida y dentro del plan gratuito
const MAX_CONTACTS = 50;

// Resend permite unas 2 peticiones por segundo en el plan gratuito
const DELAY_MS = 600;

const DEMO_MESSAGE = 'El envío está deshabilitado en la demo pública.';

export async function sendTest(previousState, formData) {
  const id = String(formData.get('id') || '');
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!isOwner(user?.email)) return { error: DEMO_MESSAGE };

  const { data: campaign } = await supabase
    .from('campaigns')
    .select('subject, html')
    .eq('id', id)
    .maybeSingle();

  if (!campaign) return { error: 'No se encontró la campaña.' };

  try {
    const contact = { name: 'Prueba', email: user.email };

    const { error } = await getResend().emails.send({
      from: FROM,
      to: [user.email],
      subject: `[Prueba] ${personalize(campaign.subject, contact)}`,
      html: personalize(campaign.html, contact),
    });

    if (error) return { error: `Resend respondió: ${error.message}` };

    return { success: `Prueba enviada a ${user.email}.` };
  } catch (err) {
    return { error: err.message };
  }
}

export async function sendCampaign(previousState, formData) {
  const id = String(formData.get('id') || '');
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!isOwner(user?.email)) return { error: DEMO_MESSAGE };

  const { data: contacts } = await supabase
    .from('contacts')
    .select('id, email, name')
    .order('created_at')
    .limit(MAX_CONTACTS + 1);

  if (!contacts?.length) {
    return { error: 'No tienes contactos. Agrega al menos uno.' };
  }

  if (contacts.length > MAX_CONTACTS) {
    return { error: `Por ahora el límite es de ${MAX_CONTACTS} contactos por envío.` };
  }

  // Marca la campaña como enviada SOLO si sigue en borrador. Si dos clics
  // llegan al mismo tiempo, solo uno "gana" y la campaña no se envía doble.
  const { data: campaign } = await supabase
    .from('campaigns')
    .update({ status: 'sent', sent_at: new Date().toISOString() })
    .eq('id', id)
    .eq('status', 'draft')
    .select('subject, html')
    .maybeSingle();

  if (!campaign) {
    return { error: 'Esta campaña ya se envió o no existe.' };
  }

  let resend;

  try {
    resend = getResend();
  } catch (err) {
    // Sin llave no se envió nada: la campaña vuelve a borrador
    await supabase.from('campaigns').update({ status: 'draft', sent_at: null }).eq('id', id);
    return { error: err.message };
  }

  const rows = [];

  for (const [index, contact] of contacts.entries()) {
    if (index > 0) await sleep(DELAY_MS);

    let result;

    try {
      result = await resend.emails.send({
        from: FROM,
        to: [contact.email],
        subject: personalize(campaign.subject, contact),
        html: personalize(campaign.html, contact),
      });
    } catch (err) {
      result = { error: { message: err.message } };
    }

    rows.push({
      campaign_id: id,
      contact_id: contact.id,
      email: contact.email,
      status: result.error ? 'failed' : 'sent',
      resend_id: result.data?.id ?? null,
      error: result.error?.message ?? null,
    });
  }

  await supabase.from('sends').insert(rows);

  revalidatePath(`/campaigns/${id}`);
  revalidatePath('/campaigns');

  const failed = rows.filter((row) => row.status === 'failed').length;

  return {
    success: `Envío terminado: ${rows.length - failed} enviados, ${failed} con error.`,
  };
}