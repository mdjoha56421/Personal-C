/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';

interface InputProps {
  id: string;
  label?: string;
  error?: string;
  helperText?: string;
  className?: string;
  value?: string;
  type?: string;
  maxLength?: number;
  placeholder?: string;
  onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
  disabled?: boolean;
}

export default function Input({
  id,
  label,
  error,
  helperText,
  className = '',
  value,
  type = 'text',
  maxLength,
  placeholder,
  onChange,
  disabled = false,
}: InputProps) {
  return (
    <div className="w-full flex flex-col space-y-1.5">
      {label && (
        <label htmlFor={id} className="text-xs font-semibold text-[#6E6E73] px-1 select-none font-sans">
          {label}
        </label>
      )}
      <div className="relative">
        <input
          id={id}
          value={value}
          type={type}
          maxLength={maxLength}
          placeholder={placeholder}
          onChange={onChange}
          disabled={disabled}
          className={`
            w-full px-4 py-3 bg-white border text-[#1D1D1F] font-sans text-sm rounded-2xl transition-all outline-none
            placeholder:text-[#AEAEB2]
            ${error 
              ? 'border-red-500 focus:border-red-600 focus:ring-1 focus:ring-red-500' 
              : 'border-[#E5E5EA] focus:border-[#007AFF] focus:ring-1 focus:ring-[#007AFF]'}
            disabled:opacity-50 disabled:bg-[#F5F5F7]
            ${className}
          `}
        />
      </div>
      {error && (
        <p className="text-xs text-red-500 px-1 font-sans">
          {error}
        </p>
      )}
      {!error && helperText && (
        <p className="text-xs text-[#6E6E73] px-1 font-sans">
          {helperText}
        </p>
      )}
    </div>
  );
}
