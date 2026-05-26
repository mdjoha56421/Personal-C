/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { MessageCircle, Moon, Lock, BookOpen, Coffee, Laugh, Hash, ArrowRight } from 'lucide-react';
import { motion } from 'motion/react';
import { Room } from '../types';
import Button from './Button';

interface RoomCardProps {
  key?: string | number;
  room: Room;
  onJoin: (roomId: string) => void;
  mockActiveCount: number;
}

export default function RoomCard({ room, onJoin, mockActiveCount }: RoomCardProps) {
  // Map room name to high-quality lucide icon
  const getIcon = (name: string) => {
    const n = name.toLowerCase();
    if (n.includes('random')) return <MessageCircle className="w-5 h-5 text-indigo-500" />;
    if (n.includes('night') || n.includes('late')) return <Moon className="w-5 h-5 text-blue-600" />;
    if (n.includes('confess')) return <Lock className="w-5 h-5 text-rose-500" />;
    if (n.includes('study') || n.includes('break')) return <BookOpen className="w-5 h-5 text-emerald-500" />;
    if (n.includes('meme') || n.includes('zone')) return <Laugh className="w-5 h-5 text-amber-500" />;
    if (n.includes('chill') || n.includes('lobby')) return <Coffee className="w-5 h-5 text-orange-500" />;
    return <Hash className="w-5 h-5 text-[#6E6E73]" />;
  };

  return (
    <motion.div
      id={`room-card-${room.id}`}
      whileHover={{ y: -3, transition: { duration: 0.2 } }}
      className="p-5 bg-white rounded-[24px] border border-[#E5E5EA] shadow-sm hover:shadow-md transition-shadow duration-200 flex flex-col justify-between"
    >
      <div>
        <div className="flex items-center justify-between mb-3">
          <div className="p-2.5 bg-[#F5F5F7] rounded-xl flex items-center justify-center">
            {getIcon(room.name)}
          </div>
          <div className="flex items-center space-x-1.5 bg-[#E5F1FF] text-[#007AFF] px-2.5 py-1 rounded-full text-xs font-semibold">
            <span className="w-1.5 h-1.5 bg-[#007AFF] rounded-full animate-pulse" />
            <span>{mockActiveCount} active</span>
          </div>
        </div>

        <h3 className="text-base font-semibold text-[#1D1D1F] tracking-tight mb-1 font-sans">
          {room.name}
        </h3>
        <p className="text-xs text-[#6E6E73] leading-relaxed mb-6 font-sans">
          {room.description}
        </p>
      </div>

      <Button
        id={`room-join-${room.id}`}
        variant="secondary"
        size="sm"
        fullWidth
        onClick={() => onJoin(room.id)}
        className="group !rounded-xl hover:!bg-[#007AFF] hover:!text-white hover:!border-transparent transition-all duration-200"
      >
        <span className="flex items-center justify-center space-x-1 font-sans font-medium text-xs">
          <span>Join Chat</span>
          <ArrowRight className="w-3.5 h-3.5 opacity-60 group-hover:translate-x-0.5 transition-transform" />
        </span>
      </Button>
    </motion.div>
  );
}
