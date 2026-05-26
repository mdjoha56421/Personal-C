/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Shuffle, Edit3, Sparkles, Check } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import React, { useState } from 'react';
import Button from './Button';
import Input from './Input';

interface NameGeneratorProps {
  initialName?: string;
  initialColor?: string;
  onSave: (name: string, color: string) => void;
  isLoading?: boolean;
}

const FUNNY_NAMES = [
  'Silent Mango', 'Potato Ninja', 'Sleepy Panda', 'Ghost Banana',
  'Pixel Duck', 'Lazy Wizard', 'Coffee Cat', 'Angry Coconut',
  'Moon Rabbit', 'Drama Llama', 'Neon Squirrel', 'Sassy Avocado',
  'Galactic Otter', 'Cosmic Waffle', 'Quantum Bagel', 'Velvet Cheetah',
  'Disco Penguin', 'Hyper Cactus', 'Techno Koala', 'Silly Salmon'
];

const AVATAR_COLORS = [
  { label: 'Blue', value: 'bg-[#007AFF]' },
  { label: 'Coral', value: 'bg-orange-500' },
  { label: 'Amber', value: 'bg-amber-500' },
  { label: 'Mint', value: 'bg-emerald-500' },
  { label: 'Teal', value: 'bg-teal-500' },
  { label: 'Indigo', value: 'bg-indigo-500' },
  { label: 'Violet', value: 'bg-purple-500' },
  { label: 'Rose', value: 'bg-rose-500' }
];

export default function NameGenerator({
  initialName = '',
  initialColor = '',
  onSave,
  isLoading = false
}: NameGeneratorProps) {
  const [name, setName] = useState(() => {
    if (initialName) return initialName;
    const randomIndex = Math.floor(Math.random() * FUNNY_NAMES.length);
    return FUNNY_NAMES[randomIndex];
  });

  const [color, setColor] = useState(() => {
    if (initialColor) return initialColor;
    const randomIndex = Math.floor(Math.random() * AVATAR_COLORS.length);
    return AVATAR_COLORS[randomIndex].value;
  });

  const handleShuffle = () => {
    // Pick another funny name (ensure it's different)
    const availableNames = FUNNY_NAMES.filter(n => n !== name);
    const randomName = availableNames[Math.floor(Math.random() * availableNames.length)];
    setName(randomName);

    // Pick random color
    const randomColor = AVATAR_COLORS[Math.floor(Math.random() * AVATAR_COLORS.length)].value;
    setColor(randomColor);
  };

  const handleSave = () => {
    const finalName = name.trim();
    if (finalName.length < 2) return;
    onSave(finalName, color);
  };

  // Extract initials
  const initials = name
    ? name.split(' ').map(p => p[0]).join('').substring(0, 2).toUpperCase()
    : '??';

  return (
    <div id="name-generator-panel" className="flex flex-col space-y-8">
      {/* Persona Preview Card */}
      <div className="flex flex-col items-center justify-center p-6 bg-white rounded-[28px] border border-[#E5E5EA] shadow-sm select-none">
        <label className="text-xs font-semibold text-[#6E6E73] uppercase tracking-wider mb-4 font-sans text-center">
          Review Your Persona
        </label>
        
        {/* Avatar Ring */}
        <div className="relative mb-5">
          <AnimatePresence mode="wait">
            <motion.div
              key={`${name}-${color}`}
              initial={{ scale: 0.82, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.82, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 200, damping: 20 }}
              className={`w-24 h-24 rounded-full flex items-center justify-center font-bold text-3xl text-white shadow-xl ${color}`}
            >
              {initials}
            </motion.div>
          </AnimatePresence>
          <motion.button
            id="shuffler-floating-btn"
            onClick={handleShuffle}
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            className="absolute bottom-0 right-0 p-2.5 bg-[#007AFF] text-white rounded-full border-4 border-white shadow-md hover:bg-[#0062CC] transition-colors focus:outline-none"
            title="Randomize persona"
          >
            <Shuffle className="w-4 h-4" />
          </motion.button>
        </div>

        {/* Generated Name Text Display */}
        <AnimatePresence mode="wait">
          <motion.h2
            key={name}
            initial={{ y: 5, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -5, opacity: 0 }}
            transition={{ duration: 0.15 }}
            className="text-xl font-bold text-[#1D1D1F] tracking-tight text-center font-sans"
          >
            {name || 'Click Shuffle!'}
          </motion.h2>
        </AnimatePresence>
        <p className="text-xs text-[#6E6E73] mt-1 font-sans">
          Your unique identifier in rooms
        </p>
      </div>

      {/* Manual Name Editing */}
      <div className="space-y-4">
        <Input
          id="custom-funny-name-input"
          label="Tweak Display Name"
          value={name}
          maxLength={25}
          placeholder="Enter funny moniker..."
          onChange={(e) => setName(e.target.value)}
          error={name.trim().length < 2 ? 'Name should be at least 2 characters long' : ''}
          helperText="Maximum length is 25 characters"
        />

        {/* Color Palette Picker */}
        <div className="space-y-2 select-none">
          <span className="text-xs font-semibold text-[#6E6E73] px-1 font-sans">
            Choose Badge Color
          </span>
          <div className="flex flex-wrap gap-3 p-3 bg-white border border-[#E5E5EA] rounded-[20px]">
            {AVATAR_COLORS.map((item) => {
              const active = color === item.value;
              return (
                <button
                  id={`color-picker-${item.label}`}
                  key={item.label}
                  type="button"
                  onClick={() => setColor(item.value)}
                  className={`w-8 h-8 rounded-full transition-all duration-200 outline-none flex items-center justify-center border-2 ${item.value} ${
                    active ? 'border-indigo-600 scale-110 shadow-sm' : 'border-transparent opacity-85 hover:opacity-100 hover:scale-105'
                  }`}
                  title={item.label}
                >
                  {active && <Check className="w-4 h-4 text-white" />}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Action Submit */}
      <Button
        id="submit-persona-btn"
        onClick={handleSave}
        disabled={name.trim().length < 2}
        isLoading={isLoading}
        fullWidth
        size="lg"
      >
        <span className="flex items-center space-x-2 font-sans font-semibold">
          <Sparkles className="w-4 h-4" />
          <span>Looks Great, Let's Go!</span>
        </span>
      </Button>
    </div>
  );
}
