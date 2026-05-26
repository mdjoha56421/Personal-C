/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Flag, ShieldAlert } from 'lucide-react';
import { motion } from 'motion/react';
import React, { useState } from 'react';
import { Message } from '../types';

interface ChatBubbleProps {
  key?: string | number;
  message: Message;
  isCurrentUser: boolean;
  avatarColor?: string;
  onReport: (messageId: string) => void;
}

export default function ChatBubble({ message, isCurrentUser, avatarColor = 'bg-blue-400', onReport }: ChatBubbleProps) {
  const [showReport, setShowReport] = useState(false);
  const [reported, setReported] = useState(false);

  const formattedTime = () => {
    try {
      const date = new Date(message.created_at);
      return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } catch {
      return '';
    }
  };

  const handleReportClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (reported) return;
    
    // Trigger callback
    onReport(message.id);
    setReported(true);
    setShowReport(false);
  };

  // Extract initials for avatar
  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(part => part[0])
      .join('')
      .substring(0, 2)
      .toUpperCase();
  };

  return (
    <div 
      className={`flex w-full items-end space-x-2 mb-3.5 group select-none ${isCurrentUser ? 'justify-end' : 'justify-start'}`}
      onMouseEnter={() => setShowReport(true)}
      onMouseLeave={() => setShowReport(false)}
      onClick={() => setShowReport(!showReport)}
    >
      {/* Avatar for other users */}
      {!isCurrentUser && (
        <div 
          className={`w-8 h-8 rounded-full flex items-center justify-center text-[10px] font-bold text-white shadow-sm flex-shrink-0 mb-1 ${avatarColor}`}
          title={message.funny_name}
        >
          {getInitials(message.funny_name)}
        </div>
      )}

      {/* Message and Metadata Container */}
      <div className={`flex flex-col max-w-[70%] ${isCurrentUser ? 'items-end' : 'items-start'}`}>
        {/* Name above other's bubble */}
        {!isCurrentUser && (
          <span className="text-[11px] font-medium text-[#6E6E73] mb-0.5 ml-1 select-none font-sans">
            {message.funny_name}
          </span>
        )}

        {/* Bubble */}
        <motion.div
          layoutId={`bubble-${message.id}`}
          className={`
            relative px-4 py-2.5 rounded-2xl shadow-sm text-sm break-words leading-relaxed font-sans
            ${isCurrentUser 
              ? 'bg-[#007AFF] text-white rounded-br-none' 
              : 'bg-white text-[#1D1D1F] border border-[#E5E5EA] rounded-bl-none'}
          `}
        >
          {reported ? (
            <span className="text-xs italic opacity-60 flex items-center space-x-1 font-sans">
              <ShieldAlert className="w-3.5 h-3.5" />
              <span>This message was hidden (reported for moderation)</span>
            </span>
          ) : (
            <span>{message.content}</span>
          )}
        </motion.div>

        {/* Date below bubble */}
        <div className="flex items-center space-x-2 mt-1 select-none font-sans">
          <span className="text-[9px] text-[#AEAEB2]">
            {formattedTime()}
          </span>

          {/* Report visual action trigger */}
          {!reported && (showReport || reported) && (
            <button
              id={`report-btn-${message.id}`}
              onClick={handleReportClick}
              className={`text-[9.5px] font-medium flex items-center space-x-0.5 transition-colors focus:outline-none ${
                isCurrentUser 
                  ? 'text-white/60 hover:text-white' 
                  : 'text-[#AEAEB2] hover:text-rose-500'
              }`}
            >
              <Flag className="w-2.5 h-2.5" />
              <span>Report</span>
            </button>
          )}

          {reported && (
            <span className="text-[9px] text-rose-500 font-semibold flex items-center space-x-0.5 uppercase tracking-wider font-sans">
              <span>Reported</span>
            </span>
          )}
        </div>
      </div>

      {/* Avatar for current user on the right side */}
      {isCurrentUser && (
        <div 
          className={`w-8 h-8 rounded-full flex items-center justify-center text-[10px] font-bold text-white shadow-sm flex-shrink-0 mb-1 ${avatarColor}`}
          title="You"
        >
          {getInitials(message.funny_name)}
        </div>
      )}
    </div>
  );
}
