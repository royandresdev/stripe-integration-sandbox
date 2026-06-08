import { NextResponse } from 'next/server';
import { stripe } from '@/lib/stripe';

/**
 * Route Handler para los Webhooks de Stripe (Endpoint de Servidor).
 * Recibe notificaciones asíncronas de eventos ocurridos en Stripe (ej: pago completado, fallado, etc.).
 * 
 * IMPORTANTE: Para garantizar la integridad física de los datos y evitar fraudes,
 * validamos que el payload provenga legítimamente de Stripe comprobando su firma digital.
 */
export async function POST(req: Request) {
  // 1. Obtenemos el cuerpo crudo de la petición en formato texto plano.
  // Es crítico usar '.text()' en lugar de '.json()' ya que la verificación de firma
  // de Stripe requiere el payload crudo y exacto (byte por byte) enviado por sus servidores.
  const rawBody = await req.text();
  
  // 2. Extraemos la firma de los headers HTTP
  const signature = req.headers.get('stripe-signature');

  if (!signature) {
    console.error('[Webhook Error] Falta la cabecera "stripe-signature" en la petición.');
    return NextResponse.json(
      { error: 'Falta la firma de autenticación del webhook.' },
      { status: 400 }
    );
  }

  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!webhookSecret) {
    console.error(
      '[Webhook Error] La variable STRIPE_WEBHOOK_SECRET no está configurada. ' +
      'Por favor, ejecuta "stripe listen" y configura la clave en .env.local.'
    );
    return NextResponse.json(
      { error: 'El servidor de webhooks no está configurado.' },
      { status: 500 }
    );
  }

  let event;

  try {
    // 3. Reconstruimos el evento de Stripe validando la firma digital criptográficamente
    event = stripe.webhooks.constructEvent(rawBody, signature, webhookSecret);
  } catch (err: any) {
    // Si la firma no coincide (llave incorrecta, body alterado, etc.), arrojamos un error 400.
    console.error(`[Webhook Error] Falló la verificación de firma: ${err.message}`);
    return NextResponse.json(
      { error: `Firma inválida: ${err.message}` },
      { status: 400 }
    );
  }

  // 4. Procesamos el tipo de evento recibido
  console.log(`[Webhook] Evento recibido con éxito: ${event.type} [${event.id}]`);

  switch (event.type) {
    // Evento gatillado cuando el dinero ha sido cobrado con éxito.
    case 'payment_intent.succeeded': {
      const paymentIntent = event.data.object as any;
      
      console.log('--------------------------------------------------');
      console.log('💰 ¡TRANSACCIÓN EXITOSA CONFIRMADA VÍA WEBHOOK!');
      console.log(`ID Transacción (PaymentIntent): ${paymentIntent.id}`);
      console.log(`Total Cobrado: ${paymentIntent.amount / 100} ${paymentIntent.currency.toUpperCase()}`);
      console.log(`Método de Pago: ${paymentIntent.payment_method_types.join(', ')}`);
      
      // Accedemos a los metadatos agregados al crear el PaymentIntent en las Server Actions
      if (paymentIntent.metadata) {
        console.log(`ID Producto: ${paymentIntent.metadata.productId}`);
        console.log(`Nombre del Producto: ${paymentIntent.metadata.productName}`);
      }
      console.log('--------------------------------------------------');
      
      // NOTA POST-PoC: Aquí integrarías Prisma ORM para actualizar tu base de datos:
      // await db.order.update({ where: { paymentIntentId: paymentIntent.id }, data: { status: 'PAID' } })
      break;
    }

    // Evento gatillado cuando un intento de pago falla.
    case 'payment_intent.payment_failed': {
      const paymentIntent = event.data.object as any;
      const lastError = paymentIntent.last_payment_error?.message || 'Error no especificado';
      
      console.warn('--------------------------------------------------');
      console.warn('❌ ¡INTENTO DE PAGO RECHAZADO / FALLIDO VÍA WEBHOOK!');
      console.warn(`ID Transacción (PaymentIntent): ${paymentIntent.id}`);
      console.warn(`Razón del fallo: ${lastError}`);
      console.warn('--------------------------------------------------');
      
      // NOTA POST-PoC: Aquí actualizarías el pedido en base de datos a estado 'FAILED'
      break;
    }

    // Otros eventos que podrían ser interesantes en producción (ej: suscripción creada, reembolso, etc.)
    default:
      console.log(`[Webhook] Evento omitido (no se requiere acción comercial): ${event.type}`);
  }

  // 5. Retornamos un estado 200 a Stripe para confirmar que recibimos y procesamos el evento.
  // Si no respondemos con un 200, Stripe reintentará enviar el webhook a intervalos regulares.
  return NextResponse.json({ received: true });
}
