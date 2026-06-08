'use server';

import { stripe } from '@/lib/stripe';
import { CreatePaymentIntentResponse } from '@/types';
import { MOCK_PRODUCTS } from './products';

/**
 * Server Action para inicializar un flujo de pago con Stripe.
 * Genera un PaymentIntent de forma segura en el servidor, manteniendo oculta la clave secreta.
 * 
 * @param productId El identificador del producto que el usuario desea comprar.
 * @returns Un objeto con el 'clientSecret' requerido por Stripe Elements en el frontend o un 'error'.
 */
export async function createPaymentIntent(productId: string): Promise<CreatePaymentIntentResponse> {
  try {
    // 1. Buscamos el producto en nuestro catálogo definido en el servidor.
    // Esto evita que un usuario malicioso envíe un precio modificado desde la consola de su navegador.
    const product = MOCK_PRODUCTS.find((p) => p.id === productId);
    
    if (!product) {
      return { error: 'El producto seleccionado no fue encontrado en nuestro catálogo.' };
    }

    // 2. Creamos el PaymentIntent a través del SDK de Stripe.
    // Un PaymentIntent representa el ciclo de vida de un pago en Stripe.
    const paymentIntent = await stripe.paymentIntents.create({
      amount: product.price,       // Monto de la transacción en centavos.
      currency: product.currency,   // Moneda en la que se cobrará.
      
      // Habilitamos la configuración automática de métodos de pago.
      // Stripe mostrará automáticamente opciones elegibles como Tarjetas, Link, Apple Pay, etc.
      automatic_payment_methods: {
        enabled: true,
      },
      
      // Adjuntamos metadatos adicionales para facilitar el rastreo en el Dashboard de Stripe
      // y procesarlo más tarde en la verificación del Webhook.
      metadata: {
        productId: product.id,
        productName: product.name,
      },
    });

    // 3. Devolvemos el client_secret al cliente. Este token temporal le da autorización
    // al frontend de Stripe Elements para confirmar el pago directamente con las APIs de Stripe.
    return {
      clientSecret: paymentIntent.client_secret,
      paymentIntentId: paymentIntent.id,
    };
  } catch (error: any) {
    // Registramos el error en la consola del servidor.
    console.error('Error en Server Action "createPaymentIntent":', error);
    
    return {
      error: error.message || 'Ocurrió un error inesperado al procesar la solicitud de pago.',
    };
  }
}
