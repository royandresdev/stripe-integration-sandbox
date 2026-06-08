import React from 'react';
import Link from 'next/link';
import { XCircle, ArrowLeft } from 'lucide-react';

export const metadata = {
  title: 'Pago Cancelado | Stripe Integration Sandbox',
  description: 'El flujo de checkout fue cancelado por el usuario o rechazado.',
};

/**
 * Landing Page de Cancelación de Pago (Server Component).
 * Informa cordialmente al usuario que la transacción se canceló, garantizando
 * que no se efectuó ningún débito y ofreciéndole regresar al checkout.
 */
export default function CancelPage() {
  return (
    <main className="min-h-screen bg-[#070b15] text-slate-100 flex flex-col items-center justify-center p-4 md:p-8 font-sans">
      
      {/* Contenedor central Glassmorphism */}
      <div className="w-full max-w-md bg-slate-950/60 border border-slate-800/80 rounded-3xl p-6 md:p-8 shadow-[0_15px_30px_rgba(0,0,0,0.4)] backdrop-blur-md text-center space-y-6 relative overflow-hidden">
        
        {/* Adorno brillante de fondo en la tarjeta */}
        <div className="absolute -right-16 -bottom-16 w-36 h-36 bg-red-500/5 rounded-full blur-2xl pointer-events-none" />

        {/* Ícono de cancelación */}
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-red-950/20 border border-red-900/50 text-red-500 mb-2">
          <XCircle className="w-10 h-10" />
        </div>

        {/* Mensaje descriptivo */}
        <h1 className="text-2xl font-bold text-white tracking-tight">Proceso Cancelado</h1>
        <p className="text-sm text-slate-400 max-w-xs mx-auto leading-relaxed">
          Has cancelado el proceso de pago de forma manual. No se ha realizado ningún débito ni cargo en tu cuenta bancaria.
        </p>

        {/* Acciones del usuario */}
        <div className="pt-4">
          <Link
            href="/"
            className="inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 hover:text-white hover:border-slate-700 text-sm font-semibold transition-all duration-200 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" /> Volver al Checkout
          </Link>
        </div>
      </div>
    </main>
  );
}
