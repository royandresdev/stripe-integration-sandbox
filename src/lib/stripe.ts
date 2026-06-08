import Stripe from 'stripe';

// Validamos que la clave secreta de Stripe esté configurada antes de inicializar el SDK.
// Esta validación temprana evita errores silenciosos en tiempo de ejecución.
if (!process.env.STRIPE_SECRET_KEY) {
  throw new Error('La variable de entorno STRIPE_SECRET_KEY no está configurada.');
}

/**
 * Instancia global del SDK de Stripe.
 * Centraliza toda la comunicación de backend con los servicios de Stripe (Service Layer Pattern).
 * La propiedad `typescript: true` asegura que todas las llamadas y retornos de funciones tengan
 * auto-completado y tipado estricto en nuestro entorno de desarrollo.
 */
export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY, {
  // Omitimos la propiedad 'apiVersion' para delegar en la versión predeterminada del SDK instalado,
  // garantizando una compatibilidad de tipados perfecta.
  typescript: true,
});
