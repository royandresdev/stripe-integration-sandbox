import React from 'react';

/**
 * Propiedades para el componente de botón personalizado.
 */
interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  // Variantes visuales que soportan diferentes propósitos en la UI
  variant?: 'primary' | 'secondary' | 'outline' | 'danger';
  // Indica si el botón está cargando (mostrará un spinner animado)
  isLoading?: boolean;
}

/**
 * Componente Button Premium.
 * Implementa micro-animaciones (hover, focus, active), gradientes estilizados y soporte para estados de carga.
 */
export const Button: React.FC<ButtonProps> = ({
  children,
  variant = 'primary',
  isLoading = false,
  className = '',
  disabled,
  ...props
}) => {
  // Estilos base comunes a todos los botones, incluyendo transiciones suaves y estados para accesibilidad
  const baseStyles = 'inline-flex items-center justify-center px-6 py-3 rounded-xl font-medium transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2 focus:ring-offset-slate-900 disabled:opacity-50 disabled:cursor-not-allowed shadow-md select-none';
  
  // Clases específicas de Tailwind para cada una de las variantes de diseño
  const variants = {
    // Variante principal con gradiente tipo Stripe/Next.js y sombras suaves
    primary: 'bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 hover:from-indigo-500 hover:via-purple-500 hover:to-pink-500 text-white shadow-purple-500/20 hover:shadow-purple-500/35 hover:-translate-y-0.5 active:translate-y-0',
    // Variante secundaria para acciones complementarias sobre fondos oscuros
    secondary: 'bg-slate-800 hover:bg-slate-700 text-slate-100 border border-slate-700 hover:border-slate-600 hover:-translate-y-0.5 active:translate-y-0',
    // Variante outline con borde sutil para menor jerarquía visual
    outline: 'bg-transparent border border-slate-700 hover:border-slate-500 text-slate-300 hover:text-white',
    // Variante de peligro para acciones destructivas o de cancelación
    danger: 'bg-red-600 hover:bg-red-500 text-white hover:-translate-y-0.5 active:translate-y-0',
  };

  return (
    <button
      disabled={disabled || isLoading}
      className={`${baseStyles} ${variants[variant]} ${className}`}
      {...props}
    >
      {isLoading ? (
        <>
          {/* Spinner SVG animado para indicar carga activa */}
          <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
          </svg>
          Procesando...
        </>
      ) : children}
    </button>
  );
};
