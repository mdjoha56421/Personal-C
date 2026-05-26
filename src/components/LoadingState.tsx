/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { motion } from 'motion/react';

interface LoadingStateProps {
  message?: string;
  size?: 'sm' | 'md' | 'lg';
}

export default function LoadingState({ message = 'Loading...', size = 'md' }: LoadingStateProps) {
  const sizeClasses = {
    sm: 'h-6 w-6 stroke-1.5',
    md: 'h-10 w-10 stroke-2',
    lg: 'h-14 w-14 stroke-2'
  };

  return (
    <div className="flex flex-col items-center justify-center py-12 px-4 text-center select-none">
      <motion.div
        animate={{ rotate: 360 }}
        transition={{ repeat: Infinity, ease: 'linear', duration: 1.2 }}
        className="text-[#007AFF] mb-4"
      >
        <svg
          className={sizeClasses[size]}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
        >
          <circle className="opacity-15" cx="12" cy="12" r="10" strokeWidth="4" />
          <path
            className="opacity-85"
            strokeLinecap="round"
            d="M12 2C6.477 2 2 6.477 2 12c0 1.895.526 3.666 1.438 5.188"
          />
        </svg>
      </motion.div>
      {message && (
        <span className="text-sm font-medium text-[#6E6E73] animate-pulse font-sans">
          {message}
        </span>
      )}
    </div>
  );
}
