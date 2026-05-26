/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { ArrowUp } from 'lucide-react';
import React, { useState, useEffect, useRef } from 'react';

interface ChatInputProps {
  onSend: (content: string) => Promise<boolean>;
  disabled?: boolean;
}

export default function ChatInput({ onSend, disabled = false }: ChatInputProps) {
  const [text, setText] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [cooldown, setCooldown] = useState(false);
  const [cooldownRemaining, setCooldownRemaining] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const MAX_LENGTH = 500;

  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (cooldownRemaining > 0) {
      timer = setTimeout(() => {
        setCooldownRemaining(prev => prev - 1);
      }, 1000);
    } else {
      setCooldown(false);
    }
    return () => clearTimeout(timer);
  }, [cooldownRemaining]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const trimmed = text.trim();
    if (!trimmed || trimmed.length > MAX_LENGTH || isSending || cooldown || disabled) {
      return;
    }

    setIsSending(true);
    const success = await onSend(trimmed);
    setIsSending(false);

    if (success) {
      setText('');
      // Trigger a anti-spam cooldown of 1.5 seconds
      setCooldown(true);
      setCooldownRemaining(1); // 1.5 seconds or rounded up to 1-2s
      
      // Auto-re-focus after brief timeout
      setTimeout(() => {
        inputRef.current?.focus();
      }, 50);
    }
  };

  const isButtonDisabled = 
    !text.trim() || 
    text.length > MAX_LENGTH || 
    isSending || 
    cooldown || 
    disabled;

  return (
    <form 
      id="chat-input-form"
      onSubmit={handleSubmit}
      className="p-3 bg-[#F5F5F7]/80 backdrop-blur-md border-t border-[#E5E5EA] flex flex-col space-y-1.5"
    >
      <div className="flex items-center space-x-2">
        <input
          ref={inputRef}
          id="chat-message-input"
          type="text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={cooldown ? "Spam control active..." : "Type a message..."}
          maxLength={MAX_LENGTH}
          disabled={disabled || isSending}
          autoComplete="off"
          className={`
            flex-1 px-4 py-3 bg-white border border-[#E5E5EA] text-sm text-[#1D1D1F] rounded-full outline-none transition-all font-sans
            placeholder:text-[#AEAEB2]
            focus:border-[#007AFF] focus:ring-1 focus:ring-[#007AFF]
            disabled:opacity-60 disabled:bg-[#F5F5F7]
          `}
        />

        <button
          id="chat-message-send-btn"
          type="submit"
          disabled={isButtonDisabled}
          className={`
            w-10 h-10 rounded-full flex items-center justify-center transition-all select-none focus:outline-none
            ${isButtonDisabled
              ? 'bg-[#E5E5EA] text-[#AEAEB2]'
              : 'bg-[#007AFF] text-white hover:bg-[#0062CC] active:scale-95 shadow-sm'}
          `}
          title={cooldown ? `Wait ${cooldownRemaining}s before sending` : 'Send message'}
        >
          <ArrowUp className="w-5 h-5" />
        </button>
      </div>

      {/* Input Stats & Character Limit bar */}
      <div className="flex justify-between items-center px-2 select-none font-sans">
        <div>
          {cooldown && (
            <span className="text-[10px] text-orange-500 font-medium animate-pulse">
              Slow down! Send available shortly...
            </span>
          )}
        </div>
        <div className="text-[10px] text-[#AEAEB2] font-medium">
          <span className={text.length >= MAX_LENGTH - 20 ? 'text-amber-500 font-semibold' : ''}>
            {text.length}
          </span>
          /{MAX_LENGTH}
        </div>
      </div>
    </form>
  );
}
