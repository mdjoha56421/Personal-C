/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Profile {
  id: string; // auth.users(id)
  funny_name: string;
  avatar_color: string;
  created_at?: string;
}

export interface Room {
  id: string;
  name: string;
  description: string;
  created_at?: string;
  active_count?: number; // active users placeholder
}

export interface Message {
  id: string;
  room_id: string;
  user_id: string;
  funny_name: string;
  content: string;
  created_at: string;
}

export type Screen = 'landing' | 'setup' | 'rooms' | 'chat';
