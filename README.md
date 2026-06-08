# Stripe Integration Sandbox - Plantilla Base (Next.js + Server Actions)

Esta es una plantilla optimizada y lista para producción diseñada para integrar de forma segura la pasarela de pagos de **Stripe** en aplicaciones web modernas utilizando **Next.js (App Router)**, **TypeScript**, y **Tailwind CSS**.

El proyecto sirve como punto de partida (Boilerplate) para implementar cobros únicos y validación de transacciones en tiempo real de forma segura, aislando la lógica sensible del servidor de la interfaz del cliente.

---

## 🌟 Características Clave

*   **Seguridad por Diseño (Server Actions)**: La clave secreta de Stripe (`STRIPE_SECRET_KEY`) se mantiene estrictamente en el servidor. Nunca viaja al navegador.
*   **Stripe Elements Integrado**: Captura datos de tarjeta de crédito de forma segura cumpliendo al 100% con la normativa **PCI-DSS**.
*   **Estética Premium y Oscura**: Formulario de pago personalizado a nivel visual mediante la **Appearance API** de Stripe, integrado de manera fluida con Tailwind CSS.
*   **Validación de Webhooks Criptográfica**: Endpoint listo en `/api/webhooks/stripe` para recibir notificaciones de transacciones, validando firmas digitales para evitar fraudes.
*   **Arquitectura Desacoplada**: Sin bases de datos ni ORM pre-instalados. Listo para conectar con Prisma, Supabase, Drizzle o cualquier base de datos que decidas utilizar para tus clientes.

---

## 📁 Estructura del Código Relevante

```text
/src
  /app
    /(checkout)
      /page.tsx                  # Pasarela visual de selección de productos y checkout.
      /success/page.tsx          # Landing de pago exitoso (consulta estado real a Stripe).
      /cancel/page.tsx           # Landing de pago cancelado.
    /api/webhooks/stripe/route.ts # Endpoint para recibir eventos de Stripe en tiempo real.
  /components
    /checkout
      StripeProvider.tsx         # Contexto cliente que inicializa Stripe Elements.
      CheckoutForm.tsx           # Formulario que inyecta campos de tarjeta y procesa el pago.
      ProductCard.tsx            # Tarjeta visual para selección de productos.
      PaymentStatus.tsx          # Consulta reactiva de estado transaccional en Stripe.
    /ui
      button.tsx                 # Botón premium animado con Tailwind.
  /lib
    stripe.ts                    # Inicialización del SDK de Stripe (Service Layer).
    products.ts                  # Catálogo estático de productos y precios.
    actions.ts                   # Server Action para crear PaymentIntents de forma segura.
  /types
    index.ts                     # Tipos de datos estáticos y respuestas API.
```

---

## 🚀 Guía de Configuración e Inicio Rápido

### 1. Clonar y Configurar Entorno
Copia el archivo de ejemplo y configúralo con tus claves de Stripe (puedes obtenerlas gratis activando el **Modo de Prueba / Test Mode** en tu [Dashboard de Stripe](https://dashboard.stripe.com/)):

```bash
cp .env.local.example .env.local
```

Abre el archivo `.env.local` y rellena las credenciales:
```env
STRIPE_SECRET_KEY=sk_test_...
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_...
```

### 2. Levantar el Servidor de Desarrollo
Instala las dependencias y corre la aplicación Next.js:

```bash
npm install
npm run dev
```
La aplicación abrirá por defecto en `http://localhost:3000` (o `http://localhost:3001` si el puerto 3000 está en uso).

### 3. Activar y Escuchar Webhooks Locales
Para que tu backend Next.js pueda recibir confirmaciones automáticas de Stripe desde tu computadora local:

1. Instala [Stripe CLI](https://docs.stripe.com/stripe-cli) e inicia sesión:
   ```bash
   stripe login
   ```
2. Redirecciona los eventos de Stripe a tu endpoint local:
   ```bash
   stripe listen --forward-to localhost:3000/api/webhooks/stripe
   ```
   *(Asegúrate de cambiar el puerto `3000` al puerto donde corra tu servidor Next.js si se autoseleccionó otro).*
3. Copia el secreto de firma (`webhook signing secret`) que te arroje la consola (empieza con `whsec_...`) y colócalo en tu `.env.local`:
   ```env
   STRIPE_WEBHOOK_SECRET=whsec_...
   ```
4. **Reinicia tu servidor de desarrollo (`npm run dev`)** para que se aplique el cambio.

---

## 🛠️ ¿Cómo adaptar esta plantilla para tus clientes?

Cuando vayas a crear un sistema de cobro real para un cliente:

1.  **Edita el catálogo de productos**: 
    Ve a [`src/lib/products.ts`](file:///d:/ProyectosWeb/stripe-integration-sandbox/src/lib/products.ts) y edita la lista `MOCK_PRODUCTS` con los nombres, descripciones y precios reales de tu cliente (recuerda que el precio se representa en centavos, ej: `$25.00` = `2500`).
2.  **Conecta la base de datos**:
    En [`src/app/api/webhooks/stripe/route.ts`](file:///d:/ProyectosWeb/stripe-integration-sandbox/src/app/api/webhooks/stripe/route.ts), dentro del caso `'payment_intent.succeeded'`, agrega la lógica del ORM de tu preferencia (ej. Prisma, Mongoose) para crear la orden en la base de datos o activar la membresía al usuario.
3.  **Configura las claves de Producción**:
    Cuando despliegues la web del cliente, cambia los valores del `.env` por claves reales (`sk_live_...` y `pk_live_...`) y registra el webhook HTTPS de producción en el panel de desarrolladores de Stripe.
