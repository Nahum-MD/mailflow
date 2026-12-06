import { createClient } from '@/lib/supabase/server';
import AppHeader from '@/components/AppHeader';
import ContactForm from './ContactForm';
import { deleteContact } from './actions';

export default async function ContactsPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: contacts, error } = await supabase
    .from('contacts')
    .select('id, email, name, created_at')
    .order('created_at', { ascending: false });

  return (
    <main className="min-h-screen bg-slate-100">
      <AppHeader email={user?.email} />

      <section className="mx-auto max-w-4xl p-8">
        <h2 className="text-2xl font-bold text-slate-900">Contactos</h2>
        <p className="mt-1 text-slate-600">
          {contacts?.length ?? 0} contactos en tu lista.
        </p>

        <div className="mt-6">
          <ContactForm />
        </div>

        {error && (
          <p className="mt-6 text-red-600">
            No se pudieron cargar los contactos.
          </p>
        )}

        {contacts?.length === 0 ? (
          <p className="mt-10 text-center text-slate-500">
            Aún no tienes contactos. Agrega el primero arriba.
          </p>
        ) : (
          <div className="mt-6 overflow-hidden rounded-xl bg-white shadow-sm ring-1 ring-slate-200">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-slate-500">
                <tr>
                  <th className="px-4 py-3 font-medium">Correo</th>
                  <th className="px-4 py-3 font-medium">Nombre</th>
                  <th className="px-4 py-3 font-medium">Agregado</th>
                  <th className="px-4 py-3" />
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {contacts?.map((contact) => (
                  <tr key={contact.id}>
                    <td className="px-4 py-3 text-slate-900">{contact.email}</td>
                    <td className="px-4 py-3 text-slate-600">
                      {contact.name || '—'}
                    </td>
                    <td className="px-4 py-3 text-slate-500">
                      {new Date(contact.created_at).toLocaleDateString('es-MX')}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <form action={deleteContact}>
                        <input type="hidden" name="id" value={contact.id} />
                        <button className="text-red-600 hover:underline">
                          Eliminar
                        </button>
                      </form>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  );
}