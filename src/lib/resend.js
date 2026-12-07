import { Resend } from 'resend';

// Remitente de prueba de Resend. Con un dominio verificado se cambia
// agregando RESEND_FROM en las variables de entorno.
export const FROM = process.env.RESEND_FROM || 'MailFlow <onboarding@resend.dev>';

// Se crea al usarse, no al importar el archivo, para que una llave
// faltante dé un error claro en el envío y no rompa toda la app.
export function getResend() {
  if (!process.env.RESEND_API_KEY) {
    throw new Error('Falta la variable RESEND_API_KEY.');
  }

  return new Resend(process.env.RESEND_API_KEY);
}

// Reemplaza las variables de MailStudio con los datos del contacto
export function personalize(text = '', contact = {}) {
  return text
    .replaceAll('{{nombre}}', contact.name || '')
    .replaceAll('{{email}}', contact.email || '');
}

export const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// Solo el dueño de la demo puede enviar correos reales.
// Así nadie más gasta la cuota de Resend ni manda correos a tu bandeja.
export function isOwner(email = '') {
  const owner = (process.env.OWNER_EMAIL || '').trim().toLowerCase();
  return Boolean(owner) && email.trim().toLowerCase() === owner;
}