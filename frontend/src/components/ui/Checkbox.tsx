import React, { useState } from 'react';
import { CheckBox, CheckBoxOutlineBlank } from '@mui/icons-material';

interface CheckboxProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label?: string;
  disabled?: boolean;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const Checkbox: React.FC<CheckboxProps> = ({
  checked,
  onChange,
  label,
  disabled = false,
  size = 'md',
  className = ''
}) => {
  const [isHovered, setIsHovered] = useState(false);

  const sizeClasses = {
    sm: 'w-4 h-4',
    md: 'w-5 h-5',
    lg: 'w-6 h-6'
  };

  const iconSizes = {
    sm: 'text-sm',
    md: 'text-base',
    lg: 'text-lg'
  };

  // Classes de base communes
  const baseClasses = 'inline-flex items-center justify-center cursor-pointer transition-all duration-200';
  
  // Classes spécifiques à chaque état
  const getStateClasses = () => {
    if (disabled) {
      return 'opacity-50 cursor-not-allowed bg-gray-100';
    }
    
    if (checked) {
      // État COCHÉ : fond blanc, icône bleue
      return 'bg-white';
    }
    
    if (isHovered) {
      // État HOVER : icône bleue
      return 'bg-white';
    }
    
    // État DÉFAUT : icône grise
    return 'bg-white';
  };

  const handleClick = () => {
    if (!disabled) {
      onChange(!checked);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      handleClick();
    }
  };

  return (
    <label className={`inline-flex items-center gap-3 cursor-pointer ${disabled ? 'cursor-not-allowed' : ''} ${className}`}>
      <div
        className={`${baseClasses} ${sizeClasses[size]} ${getStateClasses()}`}
        onClick={handleClick}
        onKeyDown={handleKeyDown}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        tabIndex={disabled ? -1 : 0}
        role="checkbox"
        aria-checked={checked}
        aria-disabled={disabled}
      >
        {checked ? (
          // État COCHÉ : icône CheckBox bleue sur fond blanc
          <CheckBox className={`text-blue-600 ${iconSizes[size]}`} />
        ) : (
          // État DÉFAUT/HOVER : icône CheckBoxOutlineBlank avec couleur conditionnelle
          <CheckBoxOutlineBlank className={`${isHovered ? 'text-blue-600' : 'text-gray-400'} ${iconSizes[size]}`} />
        )}
      </div>
      {label && (
        <span className={`text-gray-900 ${disabled ? 'text-gray-500' : ''}`}>
          {label}
        </span>
      )}
    </label>
  );
};

export default Checkbox;
