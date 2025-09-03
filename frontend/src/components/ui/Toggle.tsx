import React from 'react';
import { ToggleOn, ToggleOff } from '@mui/icons-material';

interface ToggleProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label?: string;
  description?: string;
  disabled?: boolean;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const Toggle: React.FC<ToggleProps> = ({
  checked,
  onChange,
  label,
  description,
  disabled = false,
  size = 'md',
  className = ''
}) => {
  const iconSizes = {
    sm: 'w-7 h-7',
    md: 'w-9 h-9',
    lg: 'w-10 h-10'
  };

  const baseClasses = 'inline-flex items-center justify-center bg-white cursor-pointer transition-colors';
  
  const stateClasses = disabled
    ? 'opacity-50 cursor-not-allowed'
    : checked
    ? 'bg-blue-600'
    : '';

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
    <div className={`flex items-center gap-3 ${className}`}>
      <div
        className={`
          ${baseClasses}
          ${iconSizes[size]}
          ${stateClasses}
        `.trim()}
        onClick={handleClick}
        onKeyDown={handleKeyDown}
        tabIndex={disabled ? -1 : 0}
        role="switch"
        aria-checked={checked}
        aria-disabled={disabled}
      >
        {checked ? (
          <ToggleOn className="text-blue-600" />
        ) : (
          <ToggleOff className="text-gray-600" />
        )}
      </div>
      
      {(label || description) && (
        <div className="flex-1">
          {label && (
            <label className={`block font-bold text-gray-900 ${disabled ? 'text-gray-500' : ''}`}>
              {label}
            </label>
          )}
          {description && (
            <p className={`text-sm text-gray-600 ${disabled ? 'text-gray-400' : ''}`}>
              {description}
            </p>
          )}
        </div>
      )}
    </div>
  );
};

export default Toggle;
