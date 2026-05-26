/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { motion } from 'motion/react';
import React from 'react';

interface ButtonProps {
  id: string;
  children?: React.ReactNode;
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  fullWidth?: boolean;
  isLoading?: boolean;
  className?: string;
  disabled?: boolean;
  onClick?: React.MouseEventHandler<HTMLButtonElement>;
  type?: 'button' | 'submit' | 'reset';
  title?: string;
}

export default function Button({
  id,
  children,
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  isLoading = false,
  className = '',
  disabled = false,
  onClick,
  type = 'button',
  title,
}: ButtonProps) {
  const baseStyle = 'inline-flex items-center justify-center font-sans font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-[#007AFF] focus:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none select-none';
  
  const variants = {
    primary: 'bg-[#007AFF] text-white hover:bg-[#0062CC] border border-transparent shadow-sm',
    secondary: 'bg-white text-[#1D1D1F] border border-[#E5E5EA] hover:bg-[#F5F5F7] shadow-sm',
    danger: 'bg-red-500 text-white hover:bg-red-600 border border-transparent shadow-sm',
    ghost: 'bg-transparent text-[#007AFF] hover:bg-[#F5F5F7]'
  };

  const sizes = {
    sm: 'text-xs px-3 py-1.5 rounded-full min-h-[32px]',
    md: 'text-sm px-5 py-2.5 rounded-2xl min-h-[44px]', // iOS touch target rule (min 44px)
    lg: 'text-base px-6 py-3.5 rounded-2xl min-h-[50px]'
  };

  const widthStyle = fullWidth ? 'w-full' : '';

  return (
    <motion.button
      id={id}
      type={type}
      title={title}
      onClick={onClick}
      whileTap={{ scale: disabled || isLoading ? 1 : 0.98 }}
      whileHover={{ scale: disabled || isLoading ? 1 : 1.01 }}
      className={`${baseStyle} ${variants[variant]} ${sizes[size]} ${widthStyle} ${className}`}
      disabled={disabled || isLoading}
    >
      {isLoading ? (
        <div className="flex items-center space-x-2">
          <svg className="animate-spin h-4 w-4 text-current" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
          </svg>
          <span>Please wait...</span>
        </div>
      ) : (
        children
      )}
    </motion.button>
  );
}
