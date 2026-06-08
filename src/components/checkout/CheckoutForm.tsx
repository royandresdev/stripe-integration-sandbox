'use client';

import React, { useState } from 'react';
import { useStripe, useElements, PaymentElement } from '@stripe/react-stripe-js';
import { Button } from '../ui/button';

/**
 * Componente CheckoutForm (Componente Cliente).
 * Renderiza el formulario seguro `PaymentElement` proporcionado por Stripe Elements.
 * Maneja el estado de carga y muestra mensajes de error legibles en caso de que la transacción falle.
 */
export const CheckoutForm: React.FC = () => {
  const stripe = useStripe();
  const elements = useElements();
  
  // Estado local para capturar y mostrar errores de Stripe (ej: tarjeta denegada, expirada, etc.)
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  // Estado local para prevenir clics duplicados e indicar progreso en el botón de pago
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();

    // Verificamos que Stripe y Elements se hayan inicializado correctamente
    if (!stripe || !elements) {
      return;
    }

    setIsLoading(true);
    setErrorMessage(null);

    // Confirmamos el pago. Stripe gestiona la comunicación directa con sus servidores.
    // Si el pago requiere validaciones extra (ej: 3D Secure / OTP de banco), Stripe manejará
    // la ventana modal y luego redirigirá al usuario automáticamente a la 'return_url'.
    const { error } = await stripe.confirmPayment({
      elements,
      confirmParams: {
        return_url: `${window.location.origin}/success`,
      },
    });

    // Este bloque de código solo se ejecutará si ocurre un error inmediato (ej: fondos insuficientes)
    // De lo contrario, el navegador habrá sido redirigido a la página de éxito.
    if (error) {
      setErrorMessage(error.message || 'Ocurrió un error inesperado al procesar tu pago.');
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* 
        PaymentElement inyecta dinámicamente un formulario optimizado según el país del usuario 
        y los métodos de pago habilitados en el Dashboard de Stripe.
      */}
      <PaymentElement />

      {/* Visualización de mensajes de error de forma estética */}
      {errorMessage && (
        <div className="p-4 rounded-xl bg-red-950/20 border border-red-900/50 text-red-400 text-sm leading-relaxed transition-all duration-200">
          <p className="font-semibold mb-1">Transacción no completada</p>
          <p className="text-xs text-red-300/90">{errorMessage}</p>
        </div>
      )}

      {/* Botón de confirmación con animación de procesamiento */}
      <Button
        type="submit"
        disabled={!stripe || !elements || isLoading}
        isLoading={isLoading}
        className="w-full mt-4 cursor-pointer"
      >
        Confirmar Pago Seguro
      </Button>

      {/* Nota de seguridad e integridad */}
      <p className="text-center text-xs text-slate-500 mt-4 flex items-center justify-center gap-1.5">
        <svg className="w-3.5 h-3.5 text-emerald-500" fill="currentColor" viewBox="0 0 20 20">
          <path fillRule="evenodd" d="M2.166 4.9C2.644 3.8 3.862 3 5.3 3h9.4c1.438 0 2.656.8 3.134 1.9.47 1.1.2 2.3-.6 3.1l-6.4 6.4c-.6.6-1.6.6-2.2 0l-6.4-6.4c-.8-.8-1.07-2-.6-3.1zM5.3 5c-.714 0-1.282.355-1.5.857-.206.474-.084 1 .286 1.37l5.3 5.3a.5.5 0 00.7 0l5.3-5.3c.37-.37.492-.896.286-1.37-.218-.502-.786-.857-1.5-.857H5.3z" clipRule="evenodd"/>
        </svg>
        Conexión cifrada SSL con Stripe. Tus datos bancarios no se guardan en nuestros servidores.
      </p>
    </form>
  );
};
