'use client';

import React, { useState, useEffect } from 'react';
import { createPaymentIntent } from '@/lib/actions';
import { MOCK_PRODUCTS } from '@/lib/products';
import { ProductCard } from '@/components/checkout/ProductCard';
import { StripeProvider } from '@/components/checkout/StripeProvider';
import { CheckoutForm } from '@/components/checkout/CheckoutForm';
import { CreditCard, ShieldCheck, Zap } from 'lucide-react';

/**
 * Vista de Selección de Productos y Checkout.
 * Muestra el catálogo de planes en la parte superior y carga dinámicamente
 * el formulario de pago seguro de Stripe en la parte inferior al seleccionar un producto.
 */
export default function CheckoutPage() {
  const [selectedProductId, setSelectedProductId] = useState<string>('');
  const [clientSecret, setClientSecret] = useState<string | null>(null);
  const [loadingIntent, setLoadingIntent] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  // Al cambiar la selección del producto, solicitamos un nuevo PaymentIntent al servidor
  const handleProductSelect = async (productId: string) => {
    if (productId === selectedProductId && clientSecret) {
      return; // Evita recargar si ya está seleccionado y cargado
    }
    
    setSelectedProductId(productId);
    setClientSecret(null);
    setLoadingIntent(true);
    setError(null);

    try {
      // Llamada directa al Server Action para crear el PaymentIntent de forma segura
      const response = await createPaymentIntent(productId);
      
      if (response.error) {
        setError(response.error);
      } else if (response.clientSecret) {
        setClientSecret(response.clientSecret);
      } else {
        setError('No se recibió la clave secreta del servidor de pagos.');
      }
    } catch (err: any) {
      console.error(err);
      setError('Error de comunicación con el servidor al inicializar el pago.');
    } finally {
      setLoadingIntent(false);
    }
  };

  // Pre-seleccionamos el Plan Profesional por comodidad en el PoC al montar la página
  useEffect(() => {
    handleProductSelect('prod_pro');
  }, []);

  const selectedProduct = MOCK_PRODUCTS.find((p) => p.id === selectedProductId);

  return (
    <main className="min-h-screen bg-[#070b15] text-slate-100 flex flex-col items-center justify-between p-4 md:p-8 font-sans">
      <div className="w-full max-w-6xl mx-auto flex-1 flex flex-col justify-center py-10">
        
        {/* Cabecera y Título con Estética Moderna */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-950/40 border border-purple-800/50 text-purple-400 text-xs font-semibold mb-4 tracking-wide uppercase">
            <Zap className="w-3.5 h-3.5" /> Prototipo de Integración - Sandbox
          </div>
          <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight text-white mb-4 bg-gradient-to-r from-white via-slate-200 to-slate-400 bg-clip-text text-transparent">
            Pasarela de Pago Segura
          </h1>
          <p className="text-slate-400 max-w-2xl mx-auto text-base md:text-lg">
            Selecciona uno de nuestros planes de prueba. El formulario de pago de Stripe se inicializará automáticamente de forma segura en el servidor.
          </p>
        </div>

        {/* Sección del Catálogo de Productos (Grid de 3 Columnas) */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          {MOCK_PRODUCTS.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              isSelected={selectedProductId === product.id}
              onSelect={handleProductSelect}
            />
          ))}
        </div>

        {/* Sección de Pago con Stripe Elements (Carga Dinámica) */}
        <div className="w-full max-w-xl mx-auto bg-slate-950/60 border border-slate-800/80 rounded-3xl p-6 md:p-8 shadow-[0_15px_30px_rgba(0,0,0,0.4)] backdrop-blur-md relative overflow-hidden">
          
          {/* Cabecera de la sección de pago */}
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-xl bg-purple-950/50 border border-purple-800/30 flex items-center justify-center text-purple-400">
              <CreditCard className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white">Método de Pago Seguro</h2>
              {selectedProduct && (
                <p className="text-xs text-slate-400">
                  Estás pagando por el <span className="font-semibold text-purple-400">{selectedProduct.name}</span>
                </p>
              )}
            </div>
          </div>

          {/* Estado de Carga de la API de Stripe */}
          {loadingIntent && (
            <div className="py-12 flex flex-col items-center justify-center space-y-4">
              <div className="relative w-12 h-12">
                <div className="absolute inset-0 rounded-full border-4 border-slate-800 border-t-purple-500 animate-spin" />
              </div>
              <p className="text-sm text-slate-400">
                Inicializando sesión de pago con Stripe...
              </p>
            </div>
          )}

          {/* Manejo de Errores al Crear PaymentIntent */}
          {error && (
            <div className="p-4 rounded-2xl bg-red-950/20 border border-red-900/50 text-red-400 text-sm mb-4">
              <p className="font-bold">Error de inicialización</p>
              <p className="text-xs text-red-300/90">{error}</p>
            </div>
          )}

          {/* Formulario de Stripe Elements (solo si tenemos el clientSecret) */}
          {!loadingIntent && clientSecret && (
            <div className="animate-fadeIn">
              <StripeProvider clientSecret={clientSecret}>
                <CheckoutForm />
              </StripeProvider>
            </div>
          )}

          {/* Indicación de que no hay producto seleccionado (fallback) */}
          {!loadingIntent && !clientSecret && !error && (
            <p className="text-center py-6 text-sm text-slate-500">
              Por favor, selecciona un plan de arriba para proceder al pago.
            </p>
          )}
        </div>
      </div>

      {/* Pie de Página con Garantía de Seguridad */}
      <footer className="w-full max-w-6xl mx-auto py-6 border-t border-slate-900/60 flex flex-col sm:flex-row justify-between items-center text-xs text-slate-500 gap-4">
        <p>© 2026 Stripe Integration Sandbox. Todos los derechos reservados.</p>
        <div className="flex items-center gap-1.5 text-slate-400">
          <ShieldCheck className="w-4 h-4 text-emerald-500" />
          Procesamiento de pagos securizado por Stripe. Entorno de Sandbox.
        </div>
      </footer>
    </main>
  );
}
