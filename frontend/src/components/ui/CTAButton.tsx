import React from 'react';

interface CTAButtonProps {
  children?: React.ReactNode;
  onClick?: () => void;
  type?: 'button' | 'submit' | 'reset';
  variant?: 'primary' | 'secondary' | 'success' | 'warning' | 'error' | 'outline' | 'ghost';
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  radius?: 'none' | 'sm' | 'md' | 'lg';
  icon?: React.ReactNode;
  iconPosition?: 'left' | 'right';
  disabled?: boolean;
  loading?: boolean;
  fullWidth?: boolean;
  className?: string;
}

const CTAButton: React.FC<CTAButtonProps> = ({
  children,
  onClick,
  type = 'button',
  variant = 'primary',
  size = 'md',
  radius = 'none',
  icon,
  iconPosition = 'left',
  disabled = false,
  loading = false,
  fullWidth = false,
  className = ''
}) => {
  // Classes de base
  const baseClasses = 'inline-flex items-center justify-center font-bold transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent border';
  
  // Variantes de couleur
  const variantClasses = {
    primary: 'bg-blue-600 text-white hover:bg-blue-700 focus:ring-blue-500 border-blue-600',
    secondary: 'bg-white text-blue-600 hover:bg-gray-50 focus:ring-blue-500 border-blue-600',
    success: 'bg-green-600 text-white hover:bg-green-700 focus:ring-green-500 border-green-600',
    warning: 'bg-orange-500 text-white hover:bg-orange-600 focus:ring-orange-500 border-orange-500',
    error: 'bg-red-600 text-white hover:bg-red-700 focus:ring-red-500 border-red-600',
    outline: 'bg-transparent text-gray-700 hover:bg-gray-50 focus:ring-blue-500 border-gray-300 hover:border-blue-300',
    ghost: 'bg-transparent text-gray-700 hover:bg-gray-50 focus:ring-blue-500 border-transparent'
  };
  
  // Tailles
  const sizeClasses = {
    xs: 'px-2 py-1 text-xs',
    sm: 'px-3 py-1.5 text-sm',
    md: 'px-4 py-2 text-sm',
    lg: 'px-6 py-3 text-base',
    xl: 'px-8 py-4 text-lg'
  };
  
  // Rayons de bordure
  const radiusClasses = {
    none: '',
    sm: 'rounded',
    md: 'rounded-md',
    lg: 'rounded-lg',
    full: 'rounded-full'
  };
  
  // États
  const stateClasses = disabled || loading 
    ? 'opacity-50 cursor-not-allowed' 
    : 'cursor-pointer';
  
  // Largeur
  const widthClasses = fullWidth ? 'w-full' : '';
  
  // Icône de chargement
  const loadingIcon = (
    <i className="icofont-spinner animate-spin" />
  );
  
  // Icône personnalisée ou de chargement
  const displayIcon = loading ? loadingIcon : icon;
  
  // Positionnement de l'icône
  const iconClasses = iconPosition === 'right' ? 'flex-row-reverse' : '';
  
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled || loading}
      className={`
        ${baseClasses} 
        ${variantClasses[variant]} 
        ${sizeClasses[size]} 
        ${radiusClasses[radius]} 
        ${stateClasses} 
        ${widthClasses} 
        ${iconClasses}
        ${className}
      `.trim()}
    >
      {displayIcon && (
        <span className={`${iconPosition === 'right' ? 'ml-2' : 'mr-2'}`}>
          {displayIcon}
        </span>
      )}
      {children}
    </button>
  );
};

export default CTAButton;
