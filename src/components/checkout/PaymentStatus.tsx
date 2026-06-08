'use client';

import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { loadStripe } from '@stripe/stripe-js';
import { CheckCircle2, AlertTriangle, Loader2 } from 'lucide-react';
import Link from 'next/link';

// Obtenemos la clave pública del cliente
const publishableKey = process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY;
const stripePromise = publishableKey ? loadStripe(publishableKey) : null;

/**
 * Componente PaymentStatus (Componente Cliente).
 * Lee los parámetros de la URL adjuntados por la redirección de Stripe y consulta
 * a su API el estado final del PaymentIntent utilizando el 'client_secret'.
 * Esto garantiza que la información mostrada sea 100% verídica y verificada por Stripe.
 */
export default function PaymentStatus() {
  const searchParams = useSearchParams();
  const [status, setStatus] = useState<'succeeded' | 'processing' | 'requires_payment_method' | 'loading' | 'error'>('loading');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [amountPaid, setAmountPaid] = useState<number | null>(null);
  const [currency, setCurrency] = useState<string>('usd');

  // El client_secret de la transacción es adjuntado por Stripe en la redirección
  const clientSecret = searchParams.get('payment_intent_client_secret');

  useEffect(() => {
    if (!clientSecret) {
      setStatus('error');
      setErrorMessage('No se encontró el token de pago (payment_intent_client_secret) en la URL.');
      return;
    }

    if (!stripePromise) {
      setStatus('error');
      setErrorMessage('La clave pública de Stripe no está configurada.');
      return;
    }

    stripePromise.then(async (stripe) => {
      if (!stripe) {
        setStatus('error');
        setErrorMessage('No se pudo inicializar la librería de Stripe.');
        return;
      }

      try {
        // Consultamos directamente a Stripe el estado del PaymentIntent
        // Esta operación es segura de realizar en el cliente utilizando únicamente el client_secret
        const { paymentIntent, error } = await stripe.retrievePaymentIntent(clientSecret);

        if (error) {
          setStatus('error');
          setErrorMessage(error.message || 'Error al recuperar el estado del pago.');
          return;
        }

        if (paymentIntent) {
          // Asignamos el estado en función de la respuesta de Stripe
          if (paymentIntent.status === 'succeeded') {
            setStatus('succeeded');
            setAmountPaid(paymentIntent.amount);
            setCurrency(paymentIntent.currency);
          } else if (paymentIntent.status === 'processing') {
            setStatus('processing');
          } else {
            setStatus('requires_payment_method');
          }
        }
      } catch (err: any) {
        setStatus('error');
        setErrorMessage('Ocurrió un fallo de red al verificar tu pago con Stripe.');
      }
    });
  }, [clientSecret]);

  // Utilidad de formateo de moneda localizada
  const formatPrice = (amount: number, curr: string) => {
    return new Intl.NumberFormat('es-US', {
      style: 'currency',
      currency: curr.toUpperCase(),
    }).format(amount / 100);
  };

  if (status === 'loading') {
    return (
      <div className="flex flex-col items-center justify-center py-12 space-y-4">
        <Loader2 className="w-10 h-10 text-purple-500 animate-spin" />
        <p className="text-slate-400 text-sm">Verificando transacción con Stripe...</p>
      </div>
    );
  }

  if (status === 'error') {
    return (
      <div className="text-center py-8 space-y-6">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-red-950/20 border border-red-900/50 text-red-400 mb-2">
          <AlertTriangle className="w-8 h-8" />
        </div>
        <h2 className="text-xl font-bold text-white">Error de Validación</h2>
        <p className="text-sm text-slate-400 max-w-sm mx-auto leading-relaxed">{errorMessage}</p>
        <div className="pt-2">
          <Link
            href="/"
            className="inline-flex items-center justify-center px-6 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 hover:text-white hover:border-slate-700 text-sm font-semibold transition-all duration-200"
          >
            ← Volver a la Pasarela
          </Link>
        </div>
      </div>
    );
  }

  if (status === 'processing') {
    return (
      <div className="text-center py-8 space-y-6">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-amber-950/20 border border-amber-900/50 text-amber-400 mb-2">
          <Loader2 className="w-8 h-8 animate-spin" />
        </div>
        <h2 className="text-xl font-bold text-white">Pago en Procesamiento</h2>
        <p className="text-sm text-slate-400 max-w-sm mx-auto leading-relaxed">
          Stripe está verificando el estado del cargo bancario. Te enviaremos una confirmación de éxito tan pronto como sea autorizado.
        </p>
        <div className="pt-2">
          <Link
            href="/"
            className="inline-flex items-center justify-center px-6 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 hover:text-white hover:border-slate-700 text-sm font-semibold transition-all duration-200"
          >
            Volver al Inicio
          </Link>
        </div>
      </div>
    );
  }

  if (status === 'requires_payment_method') {
    return (
      <div className="text-center py-8 space-y-6">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-red-950/20 border border-red-900/50 text-red-400 mb-2">
          <AlertTriangle className="w-8 h-8" />
        </div>
        <h2 className="text-xl font-bold text-white">Transacción Rechazada</h2>
        <p className="text-sm text-slate-400 max-w-sm mx-auto leading-relaxed">
          El cargo fue declinado por la entidad emisora de la tarjeta. Por favor, intenta de nuevo utilizando otro método de pago válido.
        </p>
        <div className="pt-2">
          <Link
            href="/"
            className="inline-flex items-center justify-center px-6 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 hover:text-white hover:border-slate-700 text-sm font-semibold transition-all duration-200"
          >
            ← Intentar de Nuevo
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="text-center py-8 space-y-6">
      {/* Ícono animado de éxito */}
      <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-emerald-950/40 border border-emerald-800/80 text-emerald-500 mb-2 animate-pulse">
        <CheckCircle2 className="w-10 h-10" />
      </div>
      <h2 className="text-2xl font-extrabold text-white tracking-tight">¡Pago Confirmado con Éxito!</h2>
      <p className="text-sm text-slate-400 max-w-sm mx-auto leading-relaxed">
        La transacción se ha completado de forma segura. Un correo electrónico con el recibo de compra te será enviado en breve.
      </p>
      
      {amountPaid !== null && (
        <div className="bg-slate-900/40 border border-slate-800/80 rounded-2xl p-4 max-w-xs mx-auto text-left space-y-2.5">
          <div className="flex justify-between text-xs text-slate-400 font-medium">
            <span>Monto Cobrado:</span>
            <span className="text-slate-100 font-bold">{formatPrice(amountPaid, currency)}</span>
          </div>
          <div className="flex justify-between text-xs text-slate-400 font-medium">
            <span>Pasarela de Pago:</span>
            <span className="text-slate-100 font-medium">Stripe API (Test)</span>
          </div>
          <div className="flex justify-between text-xs text-slate-400 font-medium">
            <span>Estado Transaccional:</span>
            <span className="text-emerald-400 font-semibold uppercase tracking-wider text-[10px] bg-emerald-950/50 px-2 py-0.5 rounded border border-emerald-900/40">
              Aprobado
            </span>
          </div>
        </div>
      )}

      <div className="pt-4">
        <Link
          href="/"
          className="inline-flex items-center justify-center px-6 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 text-white hover:from-indigo-500 hover:to-purple-500 text-sm font-semibold transition-all duration-200 shadow-md shadow-purple-500/10 cursor-pointer"
        >
          Volver a la Tienda
        </Link>
      </div>
    </div>
  );
}
