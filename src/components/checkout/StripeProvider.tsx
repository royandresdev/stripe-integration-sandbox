'use client';

import React from 'react';
import { loadStripe } from '@stripe/stripe-js';
import { Elements } from '@stripe/react-stripe-js';

// Verificación de clave pública del cliente.
// Si la clave no está configurada, mostramos un error en consola para alertar al desarrollador.
const publishableKey = process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY;
if (!publishableKey) {
  console.warn(
    'Alerta: NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY no está configurada. ' +
    'Por favor, añádela a tu archivo .env.local para que Stripe Elements funcione.'
  );
}

// Inicializamos la promesa de Stripe una única vez fuera del ciclo de renderizado.
// Esto evita llamadas duplicadas a la API de inicialización en re-renders de React.
const stripePromise = publishableKey ? loadStripe(publishableKey) : null;

interface StripeProviderProps {
  children: React.ReactNode;
  clientSecret: string;
}

/**
 * StripeProvider (Componente Cliente).
 * Envuelve el formulario de pago proporcionando el contexto de Stripe Elements.
 * Utiliza la API de apariencia (Appearance API) de Stripe para personalizar el formulario,
 * logrando un aspecto oscuro "premium" integrado estéticamente con nuestro diseño de Tailwind.
 */
export const StripeProvider: React.FC<StripeProviderProps> = ({ children, clientSecret }) => {
  // Configuración estética del formulario inyectado por Stripe.
  const options = {
    clientSecret,
    appearance: {
      theme: 'flat' as const, // Tema minimalista plano para mayor libertad de CSS.
      variables: {
        colorPrimary: '#a855f7',       // Púrpura brillante para los focos y elementos activos (purple-500).
        colorBackground: '#0b0f19',     // Fondo oscuro profundo a juego con nuestra UI (slate-950).
        colorText: '#f1f5f9',           // Texto principal en tono gris claro (slate-100).
        colorDanger: '#f87171',         // Color rojo suave para los mensajes de error.
        fontFamily: 'var(--font-geist-sans), ui-sans-serif, system-ui',
        spacingUnit: '4px',             // Espaciado compacto.
        borderRadius: '12px',           // Bordes curvos idénticos a los del resto del sandbox.
      },
      rules: {
        // Estilos específicos para las entradas de texto del formulario (Inputs)
        '.Input': {
          border: '1px solid #1e293b',  // Borde sutil gris oscuro (slate-800).
          backgroundColor: '#020617',   // Fondo negro para las cajas de texto (slate-950).
          color: '#f1f5f9',
          padding: '12px 14px',
          transition: 'all 0.2s ease',
        },
        '.Input:focus': {
          border: '1px solid #a855f7',  // Borde púrpura al enfocar.
          boxShadow: '0 0 0 3px rgba(168, 85, 247, 0.15)', // Sombra difuminada.
        },
        '.Label': {
          color: '#94a3b8',             // Color de etiquetas secundarias (slate-400).
          fontSize: '14px',
          fontWeight: '500',
          marginBottom: '6px',
        },
        '.Error': {
          fontSize: '13px',
          marginTop: '6px',
        }
      },
    },
  };

  if (!stripePromise) {
    return (
      <div className="p-6 rounded-2xl bg-red-950/20 border border-red-900/50 text-red-400">
        <h4 className="font-bold text-base mb-2">Error de Configuración de Stripe</h4>
        <p className="text-sm">
          No se pudo inicializar Stripe. Falta definir la variable{' '}
          <code className="bg-red-950/50 px-1.5 py-0.5 rounded text-xs font-mono font-bold text-red-300">
            NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY
          </code>{' '}
          en tu archivo de variables de entorno <code className="bg-red-950/50 px-1.5 py-0.5 rounded text-xs font-mono font-bold text-red-300">.env.local</code>.
        </p>
      </div>
    );
  }

  return (
    <Elements stripe={stripePromise} options={options}>
      {children}
    </Elements>
  );
};
