# ELVAN BARBER'S

Sitio web oficial y CRM privado de **ELVAN BARBER'S | Art & Style** en Cusco.

## Cómo iniciar

```bash
npm install
npm start
```

- Web: [http://localhost:3000](http://localhost:3000)
- CRM: [http://localhost:3000/admin](http://localhost:3000/admin)

## Publicación temporal en GitHub Pages

Mientras el sitio no esté en un servidor Node, la web pública puede verse en GitHub Pages:

- [https://elvanbarbers-cloud.github.io/elvan-barbers/](https://elvanbarbers-cloud.github.io/elvan-barbers/)

En GitHub Pages la reserva abre WhatsApp directo. El CRM, las reservas guardadas y WhatsApp Meta necesitan el servidor Node.

## Acceso CRM

Solo entra el correo del local: `elvanbarbers@gmail.com`

La clave la tiene únicamente el administrador del local. En el servidor se configura con la variable `ADMIN_PASSWORD`.

Desde el CRM se controlan reservas, horarios disponibles, bloqueos, promociones de todo el catálogo, clientes, datos del local y el vínculo de WhatsApp con Meta.

## WhatsApp Meta

En el CRM, sección **WhatsApp Meta**, se pegan el Phone Number ID y el token de WhatsApp Cloud API. El token queda en `data/whatsapp.json` y no se publica. Mientras Meta no esté vinculado, la reserva sigue abriendo WhatsApp con el mensaje listo.

## Datos del local

- Dirección: Av. La Cultura, paradero San Juan, carril de subida, San Jerónimo, Cusco
- WhatsApp / teléfono: 918 976 196
- Horario: todos los días, 8:30 a.m. – 9:30 p.m.
