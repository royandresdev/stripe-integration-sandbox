# Arquitectura Técnica: Plantilla de Integración de Stripe

Esta plantilla está diseñada como una base sólida y estructurada para integrar pasarelas de pago con Stripe de forma profesional. Su objetivo es mantener una clara **segregación de responsabilidades** (Frontend vs Backend), garantizar la **seguridad** de los datos de transacción y aplicar las mejores prácticas para evitar que las claves secretas del lado del servidor se expongan al cliente.

El stack tecnológico de la aplicación incluye:
- **Next.js** (App Router) como framework principal.
- **TypeScript** para tipado estático y robustez.
- **Tailwind CSS** para un diseño moderno, estético y de alto impacto.
- **Stripe Node SDK** en el servidor para crear y administrar PaymentIntents.
- **Stripe React SDK** (Stripe Elements) en el cliente para capturar datos de pago de forma segura.

---

## 1. Estructura de Carpetas (Next.js App Router)

El código se organiza en `/src` con la siguiente estructura de directorios:

```text
/src
  /app
    /(checkout)
      /page.tsx                  # Vista principal de selección de productos y checkout
      /success/page.tsx          # Landing de confirmación de pago exitoso (con Suspense)
      /cancel/page.tsx           # Landing de transacción cancelada o fallida
    /api/webhooks/stripe/route.ts # Route Handler para recibir y verificar webhooks de Stripe
  /components
    /checkout
      StripeProvider.tsx         # Contenedor cliente que carga y provee Stripe Elements
      CheckoutForm.tsx           # Formulario seguro que envuelve Stripe PaymentElement
      ProductCard.tsx            # Componente de presentación para los productos disponibles
      PaymentStatus.tsx          # Componente cliente de verificación del estado del pago
    /ui
      button.tsx                 # Componente atómico de botón estilizado con Tailwind CSS
  /lib
    stripe.ts                    # Inicialización del SDK de Stripe (Service Layer)
    products.ts                  # Catálogo estático de productos y precios
    actions.ts                   # Server Actions para procesamiento de PaymentIntents
  /types
    index.ts                     # Definición de interfaces y tipos TypeScript del proyecto
```

---

## 2. Patrones de Diseño Aplicados

### Service Layer Pattern (`/src/lib/stripe.ts`)
Toda la lógica de comunicación directa con la API de Stripe en el backend se centraliza en este archivo. Ningún componente o Server Action debe interactuar directamente con la librería de Stripe sin pasar por esta capa de servicio. Esto asegura que si la API cambia o necesitamos agregar configuraciones especiales, lo hagamos en un solo lugar.

### Server Actions Pattern (`/src/lib/actions.ts`)
Utilizamos funciones asíncronas de servidor marcadas con `'use server'` para procesar la creación y actualización del `PaymentIntent`. Dado que las Server Actions se ejecutan estrictamente en el entorno del servidor, garantizan que la **Secret Key** (`STRIPE_SECRET_KEY`) de Stripe nunca viaje ni se exponga al navegador del cliente.

### Webhook Handler Pattern (`/src/app/api/webhooks/stripe/route.ts`)
Los webhooks son cruciales para el procesamiento asíncrono y la consistencia de datos de transacciones. Implementamos una lógica estricta de validación de firmas mediante `stripe.webhooks.constructEvent` para autenticar que las peticiones recibidas provengan efectivamente de Stripe. Esto protege la API de suplantación de identidad y peticiones maliciosas.

### Container/Presentational Component Pattern
Separamos la lógica de negocio y estado (como la comunicación con Server Actions y las promesas de Stripe) de los componentes meramente visuales. Por ejemplo, `ProductCard` y `button.tsx` son componentes de presentación que reciben propiedades y clases Tailwind, facilitando su mantenimiento y rediseño estético sin romper el flujo transaccional.

---

## 3. Estado, Datos y Variables de Envorno

- **Estado de Servidor**: Aprovechamos los *Next.js Server Components* para la carga inicial y renderizado de la lista de productos ficticios directamente desde el servidor. No requerimos librerías de estado global (como Redux o React Query) para mantener la plantilla ligera y libre de sobrecarga.
- **Estado Local**: Usamos hooks estándares (`useState`, `useEffect`) para controlar el estado del formulario de pago, el producto seleccionado y los errores devueltos por la API.
- **Caché**: Utilizamos `revalidatePath` de Next.js para invalidar el estado de la caché de la UI una vez confirmada la transacción, forzando la actualización de los estados en la interfaz si fuera necesario.
- **Variables de Entorno**: El proyecto utiliza estrictamente el archivo `.env.local` (el cual nunca se sube a control de versiones) para alojar:
  - `STRIPE_SECRET_KEY`: Clave privada para llamadas de servidor.
  - `STRIPE_WEBHOOK_SECRET`: Clave secreta para la validación de firmas de webhooks.
  - `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`: Clave pública utilizada por el cliente para inicializar Stripe Elements.

---

## 4. Flujo del Ciclo de Vida de Pago

```mermaid
sequenceDiagram
    participant Usuario
    participant Cliente (NextJS)
    participant Server Action (NextJS)
    participant Stripe API
    participant Webhook Handler

    Usuario->>Cliente (NextJS): Selecciona un producto
    Cliente (NextJS)->>Server Action (NextJS): createPaymentIntent(productId)
    Server Action (NextJS)->>Stripe API: stripe.paymentIntents.create(amount, currency)
    Stripe API-->>Server Action (NextJS): Retorna PaymentIntent (client_secret)
    Server Action (NextJS)-->>Cliente (NextJS): client_secret e id de transacción
    Cliente (NextJS)->>Usuario: Renderiza Stripe PaymentElement
    Usuario->>Cliente (NextJS): Ingresa datos y presiona "Pagar"
    Cliente (NextJS)->>Stripe API: stripe.confirmPayment()
    Stripe API-->>Usuario: Solicita autenticación 3D Secure (si aplica)
    Stripe API-->>Cliente (NextJS): Redirige a /success?payment_intent_client_secret=...
    Stripe API->>Webhook Handler: Evento payment_intent.succeeded
    Webhook Handler->>Webhook Handler: Valida firma y actualiza estado/logs
```

---

## 5. Extensiones y Conexión en Proyectos Reales

Para utilizar esta plantilla en el proyecto final de un cliente, se sugiere:
1. **Middleware de Seguridad**: Incorporar Next.js Middleware para proteger las rutas privadas del usuario y evitar que usuarios no autenticados accedan a flujos de checkout específicos.
2. **Persistencia (Base de Datos)**: Integrar un ORM (como **Prisma ORM** o **Drizzle**) para registrar los pagos reales confirmados dentro del endpoint de Webhooks e impactar el estado del usuario en la base de datos de producción (ej: PostgreSQL/Supabase).
3. **Monitoreo y Observabilidad**: Implementar un logger centralizado o servicios de monitoreo (como **Sentry**) para capturar excepciones del lado del servidor y errores en la verificación del Webhook, previniendo fallos desapercibidos en la red de entrega de transacciones.
