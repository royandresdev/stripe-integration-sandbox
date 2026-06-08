/**
 * Representa la estructura de un producto dentro de nuestra plataforma.
 */
export interface Product {
  id: string;          // Identificador único del producto (ej: 'prod_basico')
  name: string;        // Nombre comercial del producto o servicio
  description: string; // Breve descripción comercial
  price: number;       // Precio total expresado en centavos (ej: 1000 = $10.00 USD) para evitar problemas de precisión decimal
  currency: string;    // Moneda del producto en formato ISO de 3 letras (ej: 'usd')
  features: string[];  // Lista de características o beneficios que incluye
}

/**
 * Respuesta devuelta por el servidor al intentar crear un PaymentIntent de Stripe.
 */
export interface CreatePaymentIntentResponse {
  clientSecret?: string | null;   // Clave única necesaria para inicializar Stripe Elements en el cliente
  paymentIntentId?: string;       // ID del PaymentIntent para registro/logs locales
  error?: string;                 // Mensaje descriptivo en caso de error
}
