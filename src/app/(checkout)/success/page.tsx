import React, { Suspense } from 'react';
import PaymentStatus from '@/components/checkout/PaymentStatus';
import { Loader2 } from 'lucide-react';

export const metadata = {
  title: 'Confirmación de Pago | Stripe Integration Sandbox',
  description: 'Resultado de la confirmación de la transacción segura con Stripe.',
};

/**
 * Landing Page de Éxito de Pago (Server Component).
 * Envuelve el componente cliente PaymentStatus en una zona Suspense para evitar
 * problemas de desoptimización de la generación estática (SSG) de Next.js debido
 * al uso de Hooks de lectura de URL (useSearchParams).
 */
export default function SuccessPage() {
  return (
    <main className="min-h-screen bg-[#070b15] text-slate-100 flex flex-col items-center justify-center p-4 md:p-8 font-sans">
      {/* Contenedor principal con diseño de tarjeta translúcida de cristal templado (Glassmorphism) */}
      <div className="w-full max-w-md bg-slate-950/60 border border-slate-800/80 rounded-3xl p-6 md:p-8 shadow-[0_15px_30px_rgba(0,0,0,0.4)] backdrop-blur-md relative overflow-hidden">
        
        {/* Adorno brillante de fondo en la tarjeta */}
        <div className="absolute -left-16 -bottom-16 w-36 h-36 bg-emerald-500/5 rounded-full blur-2xl pointer-events-none" />

        <Suspense
          fallback={
            <div className="flex flex-col items-center justify-center py-12 space-y-4">
              <Loader2 className="w-10 h-10 text-purple-500 animate-spin" />
              <p className="text-slate-400 text-sm">Cargando detalles de confirmación...</p>
            </div>
          }
        >
          {/* El componente PaymentStatus recuperará el estado exacto de Stripe */}
          <PaymentStatus />
        </Suspense>
      </div>
    </main>
  );
}
