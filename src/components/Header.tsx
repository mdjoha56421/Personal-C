/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { ChevronLeft, ShieldAlert, Sparkles, User, Database, Eye } from 'lucide-react';
import React from 'react';
import { Profile } from '../types';

interface HeaderProps {
  title: string;
  subtitle?: string;
  onBack?: () => void;
  currentProfile?: Profile | null;
  isDemoMode?: boolean;
}

export default function Header({
  title,
  subtitle,
  onBack,
  currentProfile,
  isDemoMode = false,
}: HeaderProps) {
  // Extract initials
  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(part => part[0])
      .join('')
      .substring(0, 2)
      .toUpperCase();
  };

  return (
    <header className="sticky top-0 z-30 w-full bg-white/80 backdrop-blur-md border-b border-[#E5E5EA] px-4 py-3 select-none flex items-center justify-between">
      <div className="flex items-center space-x-2.5">
        {onBack && (
          <button
            id="header-back-btn"
            onClick={onBack}
            className="p-1.5 -ml-1 rounded-full text-[#007AFF] hover:bg-[#F5F5F7] transition-colors active:scale-95"
            aria-label="Back"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>
        )}
        <div className="flex flex-col">
          <div className="flex items-center space-x-1.5">
            <h1 className="text-base font-semibold text-[#1D1D1F] tracking-tight font-sans">
              {title}
            </h1>
            {isDemoMode && (
              <span className="inline-flex items-center space-x-1 bg-amber-50 text-amber-600 border border-amber-200 text-[10px] px-1.5 py-0.5 rounded-full font-semibold font-sans">
                <Eye className="w-2.5 h-2.5" />
                <span>Demo Only</span>
              </span>
            )}
            {!isDemoMode && currentProfile && (
              <span className="w-2 h-2 bg-emerald-500 rounded-full animate-ping" title="Supabase Connected" />
            )}
          </div>
          {subtitle && (
            <span className="text-xs text-[#6E6E73] font-sans">
              {subtitle}
            </span>
          )}
        </div>
      </div>

      {/* User Status Profile Chip */}
      {currentProfile && (
        <div className="flex items-center space-x-2 bg-[#F5F5F7] px-3 py-1.5 rounded-full border border-[#E5E5EA]">
          <div 
            className={`w-5 h-5 rounded-full flex items-center justify-center text-[8px] font-bold text-white shadow-sm flex-shrink-0 ${currentProfile.avatar_color || 'bg-blue-400'}`}
          >
            {getInitials(currentProfile.funny_name)}
          </div>
          <span className="text-xs font-semibold text-[#1D1D1F] truncate max-w-[90px] font-sans">
            {currentProfile.funny_name}
          </span>
        </div>
      )}
    </header>
  );
}
