import React, { useState, useRef, useEffect } from 'react';
import { KeyboardArrowDown, Check } from '@mui/icons-material';

interface DropdownOption {
  value: string;
  label: string;
  disabled?: boolean;
}

interface DropdownProps {
  options: DropdownOption[];
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  label?: string;
  disabled?: boolean;
  size?: 'sm' | 'md' | 'lg';
  fullWidth?: boolean;
  error?: string;
  className?: string;
}

const Dropdown: React.FC<DropdownProps> = ({
  options,
  value,
  onChange,
  placeholder = 'Sélectionner une option',
  label,
  disabled = false,
  size = 'md',
  fullWidth = false,
  error,
  className = ''
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const sizeClasses = {
    sm: 'px-3 py-2 text-sm',
    md: 'px-4 py-3 text-base',
    lg: 'px-6 py-4 text-base'
  };

  const iconSizes = {
    sm: 'w-4 h-4',
    md: 'w-5 h-5',
    lg: 'w-6 h-6'
  };

  const baseClasses = 'border border-gray-300 bg-white text-gray-900 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent rounded-md cursor-pointer';
  
  const stateClasses = disabled
    ? 'opacity-50 cursor-not-allowed bg-gray-100 border-gray-300'
    : error
    ? 'border-red-600 focus:ring-red-500 focus:border-transparent'
    : 'hover:border-blue-300';

  const widthClasses = fullWidth ? 'w-full' : '';

  const selectedOption = options.find(option => option.value === value);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const handleToggle = () => {
    if (!disabled) {
      setIsOpen(!isOpen);
    }
  };

  const handleSelect = (optionValue: string) => {
    onChange(optionValue);
    setIsOpen(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      handleToggle();
    } else if (e.key === 'Escape') {
      setIsOpen(false);
    }
  };

  return (
    <div className={`${fullWidth ? 'w-full' : ''} ${className}`}>
      {label && (
        <label className="block text-sm font-bold text-gray-900 mb-2">
          {label}
        </label>
      )}
      
      <div className="relative" ref={dropdownRef}>
        <div
          className={`
            ${baseClasses}
            ${sizeClasses[size]}
            ${stateClasses}
            ${widthClasses}
            flex items-center justify-between
          `.trim()}
          onClick={handleToggle}
          onKeyDown={handleKeyDown}
          tabIndex={disabled ? -1 : 0}
          role="combobox"
          aria-expanded={isOpen}
          aria-haspopup="listbox"
          aria-disabled={disabled}
        >
          <span className={selectedOption ? 'text-gray-900' : 'text-gray-500'}>
            {selectedOption ? selectedOption.label : placeholder}
          </span>
          <KeyboardArrowDown 
            className={`text-gray-600 transition-transform ${iconSizes[size]} ${isOpen ? 'rotate-180' : ''}`} 
          />
        </div>
        
        {isOpen && (
          <div className="absolute z-50 w-full mt-1 bg-white border border-gray-200 rounded-lg shadow-lg max-h-60 overflow-auto">
            {options.map((option) => (
              <div
                key={option.value}
                className={`
                  ${sizeClasses[size]}
                  flex items-center justify-between
                  cursor-pointer
                  transition-colors
                  ${option.disabled 
                    ? 'opacity-50 cursor-not-allowed bg-gray-100' 
                    : 'hover:bg-gray-50'
                  }
                  ${option.value === value ? 'bg-gray-100' : ''}
                `.trim()}
                onClick={() => !option.disabled && handleSelect(option.value)}
              >
                <span className={option.disabled ? 'text-gray-500' : 'text-gray-900'}>
                  {option.label}
                </span>
                {option.value === value && (
                  <Check className={`text-black ${iconSizes[size]}`} />
                )}
              </div>
            ))}
            
            {options.length === 0 && (
              <div className={`${sizeClasses[size]} text-gray-500 text-center`}>
                Aucune option disponible
              </div>
            )}
          </div>
        )}
      </div>
      
      {error && (
        <div className="mt-2 text-red-600 text-sm">
          {error}
        </div>
      )}
    </div>
  );
};

export default Dropdown;
