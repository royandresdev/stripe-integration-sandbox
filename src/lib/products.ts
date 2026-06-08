import { Product } from '@/types';

/**
 * Catálogo estático de productos (Mock) accesible por componentes cliente y servidor.
 * Al estar en un archivo separado sin la directiva 'use server', puede ser importado
 * y consumido de forma segura en componentes cliente sin causar errores de compilación
 * ni proxies inválidos de Next.js.
 */
export const MOCK_PRODUCTS: Product[] = [
  {
    id: 'prod_starter',
    name: 'Plan Starter',
    description: 'Ideal para desarrolladores y proyectos independientes pequeños.',
    price: 1900, // $19.00 USD (representado en centavos)
    currency: 'usd',
    features: [
      'Acceso a la API básica de pruebas',
      'Hasta 10,000 solicitudes mensuales',
      'Soporte estándar vía correo electrónico'
    ]
  },
  {
    id: 'prod_pro',
    name: 'Plan Profesional',
    description: 'Diseñado para startups y aplicaciones en constante crecimiento comercial.',
    price: 4900, // $49.00 USD (representado en centavos)
    currency: 'usd',
    features: [
      'Acceso ilimitado a todas las APIs',
      'Métricas de rendimiento avanzadas',
      'Soporte prioritario las 24 horas',
      'Acuerdo de nivel de servicio (SLA) de 99.9%'
    ]
  },
  {
    id: 'prod_enterprise',
    name: 'Plan Enterprise',
    description: 'Soluciones a medida con requerimientos de seguridad y soporte avanzado.',
    price: 19900, // $199.00 USD (representado en centavos)
    currency: 'usd',
    features: [
      'Infraestructura de servidor dedicada',
      'Integraciones personalizadas con Stripe',
      'Administrador técnico de cuenta asignado',
      'Acuerdos de contrato flexibles'
    ]
  }
];
