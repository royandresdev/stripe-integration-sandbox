import React from 'react';
import { Product } from '@/types';
import { Check } from 'lucide-react';

interface ProductCardProps {
  product: Product;
  isSelected: boolean;
  onSelect: (productId: string) => void;
}

/**
 * Componente de tarjeta de producto (ProductCard).
 * Muestra información relevante del producto, precio formateado y lista de beneficios.
 * Aplica un borde brillante degradado y sombras dinámicas al ser seleccionado.
 */
export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  isSelected,
  onSelect,
}) => {
  // Formatea el precio de centavos a una representación decimal amigable con la moneda indicada.
  const formatPrice = (amount: number, currency: string) => {
    return new Intl.NumberFormat('es-US', {
      style: 'currency',
      currency: currency.toUpperCase(),
      minimumFractionDigits: 2,
    }).format(amount / 100);
  };

  return (
    <div
      onClick={() => onSelect(product.id)}
      className={`relative flex flex-col justify-between p-6 rounded-2xl cursor-pointer transition-all duration-300 select-none overflow-hidden h-full border
        ${
          isSelected
            ? 'bg-slate-900/90 border-purple-500 shadow-[0_0_20px_rgba(168,85,247,0.15)] scale-[1.02]'
            : 'bg-slate-950/40 border-slate-800 hover:border-slate-700 hover:bg-slate-900/40 hover:scale-[1.01]'
        }`}
    >
      {/* Efecto de brillo de fondo al seleccionarse */}
      {isSelected && (
        <div className="absolute -right-12 -top-12 w-32 h-32 bg-purple-600/10 rounded-full blur-2xl pointer-events-none" />
      )}

      <div>
        {/* Cabecera de la tarjeta */}
        <div className="flex justify-between items-start mb-4">
          <h3 className="text-xl font-bold text-slate-100">{product.name}</h3>
          
          {/* Indicador de selección */}
          <div
            className={`flex items-center justify-center w-6 h-6 rounded-full border transition-all duration-200
              ${
                isSelected
                  ? 'bg-purple-600 border-purple-500 text-white'
                  : 'border-slate-700 text-transparent'
              }`}
          >
            <Check className="w-3.5 h-3.5 stroke-[3]" />
          </div>
        </div>

        {/* Descripción comercial del producto */}
        <p className="text-sm text-slate-400 mb-6 min-h-[40px] leading-relaxed">
          {product.description}
        </p>

        {/* Precio en formato destacado */}
        <div className="flex items-baseline mb-6">
          <span className="text-4xl font-extrabold text-white tracking-tight">
            {formatPrice(product.price, product.currency)}
          </span>
          <span className="text-xs text-slate-500 font-medium ml-2 uppercase">
            / único pago
          </span>
        </div>

        {/* Línea divisoria */}
        <div className="border-t border-slate-800/80 my-4" />

        {/* Lista de características (Features) */}
        <ul className="space-y-3 mb-6">
          {product.features.map((feature, idx) => (
            <li key={idx} className="flex items-start text-sm text-slate-300">
              <span className="flex items-center justify-center w-4 h-4 rounded-full bg-indigo-950 text-indigo-400 mt-0.5 mr-2.5 flex-shrink-0">
                <Check className="w-2.5 h-2.5 stroke-[3]" />
              </span>
              <span>{feature}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* Botón visual de selección */}
      <div
        className={`w-full py-2.5 px-4 rounded-xl text-center font-semibold text-sm transition-all duration-200 mt-auto
          ${
            isSelected
              ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-lg shadow-indigo-500/20'
              : 'bg-slate-900 text-slate-300 hover:bg-slate-850 hover:text-white border border-slate-800'
          }`}
      >
        {isSelected ? 'Seleccionado' : 'Elegir Plan'}
      </div>
    </div>
  );
};
