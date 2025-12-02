import React from 'react';
// Tooltip import removed as requested to remove the icon

// --- Styled Container for Inputs ---
interface InputWrapperProps {
  label: string;
  tooltip?: string;
  error?: string;
  children: React.ReactNode;
}

export const InputWrapper: React.FC<InputWrapperProps> = ({ label, error, children }) => {
  return (
    <div className="relative mb-6 w-full">
      <div className="relative group">
        <label className="absolute -top-3 left-3 bg-white px-1 text-sm font-semibold text-navy-900 z-10 flex items-center">
          {label}
          {/* Tooltip icon removed here */}
        </label>
        <div className={`border rounded-lg p-1 bg-white transition-colors focus-within:ring-1 focus-within:ring-navy-900 ${error ? 'border-red-500' : 'border-navy-900'}`}>
          {children}
        </div>
      </div>
      {error && <p className="text-red-500 text-xs mt-1 ml-1">{error}</p>}
    </div>
  );
};

// --- Currency Input ---
interface CurrencyInputProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'onChange'> {
  label: string;
  tooltip?: string;
  error?: string;
  // We override onChange to keep compatibility but ensuring it handles the string value logic
  onChange?: (e: { target: { value: string } }) => void;
}

export const CurrencyInput: React.FC<CurrencyInputProps> = ({ label, tooltip, error, className, value, onChange, ...props }) => {
  
  // Format: 1234.56 -> 1.234,56
  const formatDisplay = (val: string | number | undefined | readonly string[]) => {
    if (val === undefined || val === null || val === '') return '';
    const str = val.toString();
    const parts = str.split('.');
    
    // Integer part with dots
    const integerPart = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ".");
    
    // Decimal part
    if (parts.length > 1) {
      return `${integerPart},${parts[1]}`;
    }
    
    // Handle dangling decimal separator (user typed "12.") which we store as "12."
    if (str.endsWith('.')) {
      return `${integerPart},`;
    }
    
    return integerPart;
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let inputValue = e.target.value;

    // Allow using dot as decimal separator (convert to comma)
    // This handles the "Numpad Dot" case or users accustomed to typing dot
    if (inputValue.endsWith('.')) {
      inputValue = inputValue.slice(0, -1) + ',';
    }
    
    // 1. Remove dots (thousands separators)
    const rawValue = inputValue.replace(/\./g, '');
    
    // 2. Validate format: digits only, optionally one comma
    // We allow empty string
    if (rawValue === '') {
       if (onChange) onChange({ target: { value: '' } });
       return;
    }

    // Regex: Start, digits, optional comma, digits, End.
    if (!/^[\d,]*$/.test(rawValue)) return; 
    
    // Prevent multiple commas
    const commas = (rawValue.match(/,/g) || []).length;
    if (commas > 1) return;

    // 3. Convert to standard JS number string (dot as decimal)
    // "1000,50" -> "1000.50"
    const standardValue = rawValue.replace(',', '.');

    if (onChange) {
      onChange({ target: { value: standardValue } });
    }
  };

  return (
    <InputWrapper label={label} tooltip={tooltip} error={error}>
      <div className="flex items-center px-3 py-2">
        <input
          type="text"
          inputMode="decimal"
          className={`w-full outline-none text-navy-900 font-medium bg-transparent ${className}`}
          placeholder="0,00"
          value={formatDisplay(value)}
          onChange={handleChange}
          style={{ colorScheme: 'light' }}
          {...props}
        />
        <span className="text-navy-900 font-bold ml-2">€</span>
      </div>
    </InputWrapper>
  );
};

// --- Select Input ---
interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label: string;
  tooltip?: string;
  options: (string | number)[];
}

export const CustomSelect: React.FC<SelectProps> = ({ label, tooltip, options, ...props }) => {
  return (
    <InputWrapper label={label} tooltip={tooltip}>
      <select
        className="w-full px-3 py-3 outline-none text-navy-900 font-medium bg-transparent cursor-pointer appearance-none"
        {...props}
      >
        {options.map((opt) => (
          <option key={opt} value={opt}>
            {opt}
          </option>
        ))}
      </select>
      <div className="absolute right-4 top-1/2 transform -translate-y-1/2 pointer-events-none">
        <svg className="w-4 h-4 text-navy-900" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </div>
    </InputWrapper>
  );
};

// --- Radio Button Group ---
interface RadioOption {
  label: string;
  value: any;
}

interface RadioGroupProps {
  options: RadioOption[];
  selectedValue: any;
  onChange: (value: any) => void;
  name: string;
}

export const RadioGroup: React.FC<RadioGroupProps> = ({ options, selectedValue, onChange, name }) => {
  return (
    <div className="flex flex-col sm:flex-row gap-4 w-full">
      {options.map((option) => {
        const isSelected = selectedValue === option.value;
        return (
          <label
            key={String(option.value)}
            className={`
              flex items-center p-4 border rounded-lg cursor-pointer transition-all duration-200 w-full
              ${isSelected ? 'bg-[#1e355e]/5 border-navy-900' : 'bg-white border-[#1e355e]/30 hover:border-navy-900'}
            `}
          >
            <input
              type="radio"
              name={name}
              value={option.value}
              checked={isSelected}
              onChange={() => onChange(option.value)}
              className="hidden"
            />
            <div className={`
              w-5 h-5 rounded-full border-2 flex items-center justify-center mr-3
              ${isSelected ? 'border-navy-900' : 'border-navy-900'}
            `}>
              {isSelected && <div className="w-2.5 h-2.5 rounded-full bg-navy-900" />}
            </div>
            <span className="text-navy-900 font-medium text-sm sm:text-base">{option.label}</span>
          </label>
        );
      })}
    </div>
  );
};