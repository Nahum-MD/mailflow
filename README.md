# MailFlow

**Plataforma de envío de campañas de email con Next.js, Supabase y Resend.**

Administra contactos, crea campañas con el HTML exportado de [MailStudio](https://github.com/Nahum-MD/email-template-builder), envíalas con Resend y revisa el resultado de cada correo.

🔗 **Demo:** [mailflow-livid-three.vercel.app](https://mailflow-livid-three.vercel.app)

![Detalle de una campaña con registro de envíos](docs/screenshot-campana.png)

---

## ¿Qué resuelve?

MailFlow es la segunda mitad del flujo de email marketing. [MailStudio](https://github.com/Nahum-MD/email-template-builder) diseña el correo y exporta HTML compatible con los clientes de correo; MailFlow lo convierte en una campaña real: a quién se envía, cómo se envía y qué pasó con cada correo.

## Funciones

- **Inicio de sesión** con correo y contraseña (Supabase Auth). Las rutas privadas están protegidas desde el servidor.
- **Contactos:** alta, baja y detección de correos duplicados.
- **Campañas:** se crean pegando el HTML o subiendo el archivo exportado de MailStudio, con vista previa aislada.
- **Envío con Resend:** prueba a tu propio correo o envío a todos los contactos, con personalización de `{{nombre}}` y `{{email}}`.
- **Registro de envíos:** estado de cada correo (enviado o con error) y el motivo del error.
- **Protección contra envíos dobles:** una campaña solo puede enviarse una vez, aunque el botón se presione dos veces.

![Lista de contactos](docs/screenshot-contactos.png)

## Demo pública

Puedes crear una cuenta y probar contactos, campañas y vista previa. **El envío real de correos está reservado a la cuenta del autor**, para proteger la cuota del servicio de envío y evitar que la demo se use para mandar spam. La restricción se valida en el servidor, no solo en la interfaz.

## Stack

| Área                          | Tecnología                              |
| ----------------------------- | --------------------------------------- |
| Framework                     | Next.js 16 (App Router, Server Actions) |
| Interfaz                      | React 19 + Tailwind CSS                 |
| Base de datos y autenticación | Supabase (PostgreSQL)                   |
| Envío de correos              | Resend                                  |
| Despliegue                    | Vercel                                  |

## Seguridad

Las decisiones de seguridad son el centro del proyecto:

- **Row Level Security (RLS) en todas las tablas.** Cada usuario solo puede leer y modificar sus propias filas. La regla vive en la base de datos, así que se cumple aunque el código del cliente se manipule.
- **`user_id` lo asigna la base de datos** (`default auth.uid()`), nunca el cliente, por lo que no se puede falsificar.
- **La llave de Resend solo existe en el servidor.** No lleva el prefijo `NEXT_PUBLIC_`, así que nunca llega al navegador.
- **Sesión validada en el servidor** con `supabase.auth.getUser()` en el proxy de Next.js, que protege todas las rutas privadas.
- **Vista previa en iframe con `sandbox`**, para que el HTML de una campaña no pueda ejecutar scripts.

## Modelo de datos

| Tabla       | Propósito                                                                                                                                                     |
| ----------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `contacts`  | Correo y nombre de cada contacto. Un correo no se repite por usuario (`unique (user_id, email)`).                                                             |
| `campaigns` | Nombre, asunto, HTML y estado (`draft` o `sent`).                                                                                                             |
| `sends`     | Un registro por correo enviado: estado, id de Resend y mensaje de error. Guarda una copia del correo para conservar el historial aunque el contacto se borre. |

## Instalación

Requiere Node.js LTS, un proyecto de [Supabase](https://supabase.com) y una cuenta de [Resend](https://resend.com).

```bash
git clone https://github.com/Nahum-MD/mailflow.git
cd mailflow
npm install
```

Copia `.env.example` como `.env.local` y llena tus valores:

```
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=
RESEND_API_KEY=
OWNER_EMAIL=
```

Crea las tablas y políticas de RLS desde el **SQL Editor** de Supabase y arranca el proyecto:

```bash
npm run dev
```

## Alcance y limitaciones

- **Modo de prueba de Resend:** sin un dominio propio verificado, Resend solo entrega correos a la dirección dueña de la cuenta. Los envíos a otros contactos quedan registrados como error, con el motivo que devuelve Resend.
- **Límite de 50 contactos por envío**, enviados de forma secuencial para respetar el límite de peticiones del plan gratuito.

## Mejoras futuras

- Importar contactos desde CSV.
- Registro de aperturas y clics con los webhooks de Resend.
- Envío en segundo plano con una cola, para listas grandes.
- Dominio propio verificado para enviar a cualquier destinatario.

## Autor

**Nahum Mendoza** · Desarrollador Web Senior especializado en email marketing y front-end.

[GitHub](https://github.com/Nahum-MD)

---

## English summary

**MailFlow** is an email campaign platform built with Next.js 16, Supabase and Resend. Users manage contacts, create campaigns from HTML exported by [MailStudio](https://github.com/Nahum-MD/email-template-builder), send them through Resend and review a per-recipient delivery log.

Security is enforced at the database level with Row Level Security on every table; the Resend API key never reaches the browser; and campaigns are claimed atomically so they can't be sent twice. In the public demo, real sending is restricted server-side to the author's account.
