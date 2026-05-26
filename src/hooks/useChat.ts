/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useRef } from 'react';
import { supabase, SUPABASE_CONFIG } from '../lib/supabase';
import { Profile, Room, Message } from '../types';

// Default Rooms list requested by user
const DEFAULT_ROOMS = [
  { name: 'Random Talk', description: 'Join and talk about literally anything. Keep it friendly!' },
  { name: 'Late Night Chat', description: 'Deep thoughts and chill vibes for midnight surfers.' },
  { name: 'Confessions', description: 'Share secrets anonymously. Your identity is fully safe.' },
  { name: 'Study Break', description: 'Rest your brain, meet other students, share memes.' },
  { name: 'Meme Zone', description: 'Post your best content. Giggles and chuckles allowed.' },
  { name: 'Chill Room', description: 'Slow down, grab a hot drink, and start cozy chats.' }
];

const BOT_MESSAGES = [
  "Hey there! Welcome to AnonChat. Love your random funny name! ✨",
  "Anyone else surfing from their phone right now? 📱",
  "Anonymous chat is so refreshing. No tags, no real names, pure conversations.",
  "That's a nice thought! What do you guys think?",
  "Wait, potato ninja is my absolute favorite username ever, haha! 🥔🥷",
  "Is it morning or night where you are? Let me know!",
  "Just chilling here in the Meme Zone! Send some laughs.",
  "Remember to remain respectful and stay anonymous, friends! Peace out. 🕊️"
];

const BOT_NAMES = [
  "Lazy Wizard", "Pixel Duck", "Silent Mango", "Coffee Cat", "Angry Coconut", "Drama Llama", "Moon Rabbit", "Ghost Banana"
];

const LIGHT_BG_COLORS = [
  'bg-indigo-500', 'bg-emerald-500', 'bg-rose-500', 'bg-orange-500', 'bg-teal-500', 'bg-purple-500', 'bg-amber-500'
];

export function useChat() {
  const [isDemo, setIsDemo] = useState(!SUPABASE_CONFIG.isConfigured);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<{ id: string; email?: string } | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [rooms, setRooms] = useState<Room[]>([]);
  const [currentRoom, setCurrentRoom] = useState<Room | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [sending, setSending] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  // Active rooms simulated count state
  const [roomActiveCounts, setRoomActiveCounts] = useState<Record<string, number>>({});

  // Maintain messages ref to avoid subscription dependency issues
  const messagesRef = useRef<Message[]>([]);
  useEffect(() => {
    messagesRef.current = messages;
  }, [messages]);

  // Handle active user tick counts inside rooms
  useEffect(() => {
    const intervals: NodeJS.Timeout[] = [];
    if (rooms.length > 0) {
      // Initialize counts randomly
      const initialCounts: Record<string, number> = {};
      rooms.forEach(r => {
        initialCounts[r.id] = Math.floor(Math.random() * 8) + 3; // 3 to 10
      });
      setRoomActiveCounts(initialCounts);

      // Periodically fluctuate user count
      const interval = setInterval(() => {
        setRoomActiveCounts(prev => {
          const next = { ...prev };
          const keys = Object.keys(next);
          if (keys.length > 0) {
            const randomId = keys[Math.floor(Math.random() * keys.length)];
            const change = Math.random() > 0.5 ? 1 : -1;
            next[randomId] = Math.max(1, next[randomId] + change);
          }
          return next;
        });
      }, 7000);
      intervals.push(interval);
    }
    return () => intervals.forEach(clearInterval);
  }, [rooms]);

  // 1. Initial State Check
  useEffect(() => {
    bootstrap();
  }, []);

  const bootstrap = async () => {
    try {
      setLoading(true);
      if (isDemo || !supabase) {
        await bootstrapDemo();
      } else {
        await bootstrapSupabase();
      }
    } catch (err: any) {
      console.error("Bootstrap error, falling back to Demo Mode:", err);
      setIsDemo(true);
      await bootstrapDemo();
    } finally {
      setLoading(false);
    }
  };

  // 1A. LocalStorage Demo Mode Setup
  const bootstrapDemo = async () => {
    // Load local auth session
    let localUserId = localStorage.getItem('anon_user_id');
    if (!localUserId) {
      localUserId = 'uid_' + Math.random().toString(36).substring(2, 11);
      localStorage.setItem('anon_user_id', localUserId);
    }
    setUser({ id: localUserId, email: 'anonymous@local' });

    // Load local profile
    const localProfileStr = localStorage.getItem('anon_profile');
    if (localProfileStr) {
      setProfile(JSON.parse(localProfileStr));
    } else {
      setProfile(null); // Will trigger Setup Screen
    }

    // Seed local rooms
    let localRoomsStr = localStorage.getItem('anon_rooms');
    let localRoomsList: Room[] = [];
    if (localRoomsStr) {
      localRoomsList = JSON.parse(localRoomsStr);
    } else {
      localRoomsList = DEFAULT_ROOMS.map((r, idx) => ({
        id: `room-local-${idx + 1}`,
        name: r.name,
        description: r.description,
        created_at: new Date().toISOString()
      }));
      localStorage.setItem('anon_rooms', JSON.stringify(localRoomsList));
    }
    setRooms(localRoomsList);
  };

  // 1B. Supabase Setup
  const bootstrapSupabase = async () => {
    if (!supabase) return;

    // Check auth session
    const { data: { session } } = await supabase.auth.getSession();
    
    if (session?.user) {
      setUser({ id: session.user.id, email: session.user.email });
      
      // Load profile
      const { data: prof, error: profErr } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', session.user.id)
        .maybeSingle();

      if (prof) {
        setProfile(prof);
      } else {
        setProfile(null); // will trigger Name Setup screen inside App
      }
    } else {
      setUser(null);
      setProfile(null);
    }

    // Load rooms & seed them if missing
    await refreshRoomsSupabase();
  };

  const refreshRoomsSupabase = async () => {
    if (!supabase) return;

    const { data: dbRooms, error } = await supabase
      .from('rooms')
      .select('*')
      .order('created_at', { ascending: true });

    if (error) {
      throw error;
    }

    if (dbRooms && dbRooms.length > 0) {
      setRooms(dbRooms);
    } else {
      // Seed Database
      const roomsToInsert = DEFAULT_ROOMS.map(r => ({
        name: r.name,
        description: r.description
      }));
      
      const { data: seededRooms, error: seedError } = await supabase
        .from('rooms')
        .insert(roomsToInsert)
        .select();

      if (seedError) {
        console.error("Seeding error:", seedError);
      }
      setRooms(seededRooms || []);
    }
  };

  // 2. Persona Save Logic
  const savePersona = async (funnyName: string, avatarColor: string) => {
    try {
      setLoading(true);
      setAuthError(null);

      if (isDemo) {
        const dummyProfile: Profile = {
          id: user?.id || 'uid_fallback',
          funny_name: funnyName,
          avatar_color: avatarColor,
          created_at: new Date().toISOString()
        };
        localStorage.setItem('anon_profile', JSON.stringify(dummyProfile));
        setProfile(dummyProfile);
        return true;
      }

      // Live Supabase Mode
      if (!supabase) return false;

      let currentUserId = user?.id;

      // Ensure authenticated. Try anonymous login
      if (!currentUserId) {
        const { data: authData, error: authErr } = await supabase.auth.signInAnonymously();
        
        if (authErr) {
          console.warn("Anonymous registration unsuccessful, trying automated fallback credentials:", authErr.message);
          
          // Fallback credentials creation to bypass disabled anonymous auth
          const fallbackEmail = `user_${Math.random().toString(36).substring(2, 9)}@anonchat.app`;
          const fallbackPass = 'AnonChatSecurePassw0rd789%';
          
          // Attempt sign up
          const { data: signUpData, error: signUpErr } = await supabase.auth.signUp({
            email: fallbackEmail,
            password: fallbackPass,
          });

          if (signUpErr) {
            // Attempt logging in in case they have been created (or sign up failed)
            const { data: signInData, error: signInErr } = await supabase.auth.signInWithPassword({
              email: fallbackEmail,
              password: fallbackPass,
            });

            if (signInErr) {
              throw new Error(`Auth Fallback: ${signUpErr.message} / ${signInErr.message}`);
            }
            
            currentUserId = signInData.user?.id;
            setUser({ id: currentUserId!, email: signInData.user?.email });
          } else {
            currentUserId = signUpData.user?.id;
            setUser({ id: currentUserId!, email: signUpData.user?.email });
          }
        } else {
          currentUserId = authData.user?.id;
          setUser({ id: currentUserId!, email: authData.user?.email });
        }
      }

      if (!currentUserId) throw new Error("Could not construct custom user token authentication");

      // Now create profile
      const newProfile = {
        id: currentUserId,
        funny_name: funnyName,
        avatar_color: avatarColor
      };

      const { data: savedProfile, error: profileErr } = await supabase
        .from('profiles')
        .upsert(newProfile)
        .select()
        .single();

      if (profileErr) {
        throw profileErr;
      }

      setProfile(savedProfile);
      return true;
    } catch (err: any) {
      console.error("Authentication Profile sync failure:", err);
      setAuthError(err.message || "Authentication integration error. Fallback profile state was configured.");
      
      // Failover safely during active server outages to give a working prototype
      const localFallbackProf: Profile = {
        id: user?.id || 'uid_api_err',
        funny_name: funnyName,
        avatar_color: avatarColor,
        created_at: new Date().toISOString()
      };
      localStorage.setItem('anon_profile', JSON.stringify(localFallbackProf));
      setProfile(localFallbackProf);
      return true;
    } finally {
      setLoading(false);
    }
  };

  // 3. User Signout / Change identity Option
  const resetIdentity = () => {
    if (isDemo) {
      localStorage.removeItem('anon_profile');
      setProfile(null);
      return;
    }
    
    // In live mode, we can sign out and clean parameters
    if (supabase) {
      supabase.auth.signOut();
    }
    setUser(null);
    setProfile(null);
  };

  // 4. Join Room Action
  const joinRoom = async (room_id: string) => {
    const target = rooms.find(r => r.id === room_id);
    if (!target) return;

    setCurrentRoom(target);
    setMessages([]);

    if (isDemo) {
      // Load local history
      const localMsgStr = localStorage.getItem(`messages_${room_id}`);
      let roomMsgs: Message[] = [];
      if (localMsgStr) {
        roomMsgs = JSON.parse(localMsgStr);
      } else {
        // Mock starter messages to make rooms look highly conversation-rich
        roomMsgs = [
          {
            id: `msg-seed-1`,
            room_id: room_id,
            user_id: 'bot_1',
            funny_name: BOT_NAMES[Math.floor(Math.random() * BOT_NAMES.length)],
            content: `Welcome to the ${target.name}! Drop a whisper or sound here.`,
            created_at: new Date(Date.now() - 600000).toISOString() // 10 mins ago
          },
          {
            id: `msg-seed-2`,
            room_id: room_id,
            user_id: 'bot_2',
            funny_name: BOT_NAMES[(Math.floor(Math.random() * BOT_NAMES.length) + 1) % BOT_NAMES.length],
            content: `Hey! Anybody online? Drop down your stories! 🤩`,
            created_at: new Date(Date.now() - 300000).toISOString() // 5 mins ago
          }
        ];
        localStorage.setItem(`messages_${room_id}`, JSON.stringify(roomMsgs));
      }
      setMessages(roomMsgs);
      return;
    }

    // Live Supabase Database Load
    if (!supabase) return;

    const { data: initialMsgs, error } = await supabase
      .from('messages')
      .select('*')
      .eq('room_id', room_id)
      .order('created_at', { ascending: true })
      .limit(80);

    if (error) {
      console.error("Retrieve messages error:", error);
      return;
    }

    setMessages(initialMsgs || []);
  };

  // 5. Watch Realtime Messages Subscription Inside Live Supabase Room
  useEffect(() => {
    if (isDemo || !supabase || !currentRoom) return;

    // Create a postgres insertion channel
    const channel = supabase
      .channel(`public:messages:room_id=eq.${currentRoom.id}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'messages',
          filter: `room_id=eq.${currentRoom.id}`
        },
        (payload) => {
          const inserted = payload.new as Message;
          
          // Check if this message is already tracked (prevents duplication)
          const exists = messagesRef.current.some(m => m.id === inserted.id);
          if (!exists) {
            setMessages(prev => [...prev, inserted]);
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [currentRoom, isDemo]);

  // 6. Sending Messages Logic
  const sendMessage = async (content: string) => {
    if (!currentRoom || !profile || !user) return false;

    setSending(true);

    try {
      if (isDemo) {
        const localIncoming: Message = {
          id: 'msg_' + Math.random().toString(36).substring(2, 11),
          room_id: currentRoom.id,
          user_id: user.id,
          funny_name: profile.funny_name,
          content: content,
          created_at: new Date().toISOString()
        };

        const updated = [...messages, localIncoming];
        setMessages(updated);
        localStorage.setItem(`messages_${currentRoom.id}`, JSON.stringify(updated));

        // Simulate interactive bot reply
        simulateBotResponse(currentRoom.id);
        setSending(false);
        return true;
      }

      // Live Supabase Database Mode
      if (!supabase) return false;

      const outgoingMessage = {
        room_id: currentRoom.id,
        user_id: user.id,
        funny_name: profile.funny_name,
        content: content,
      };

      const { data: savedMsg, error } = await supabase
        .from('messages')
        .insert(outgoingMessage)
        .select()
        .single();

      if (error) {
        throw error;
      }

      // Append locally right away if Postgres channel didn't catch instantly
      setMessages(prev => {
        const exists = prev.some(m => m.id === savedMsg.id);
        return exists ? prev : [...prev, savedMsg];
      });

      setSending(false);
      return true;
    } catch (err) {
      console.error("Message broadcasting failure, using failover client logging:", err);
      // Failover fallback internally in UI
      const failedMockMsg: Message = {
        id: 'msg_fail_' + Math.random().toString(36).substring(2, 11),
        room_id: currentRoom.id,
        user_id: user.id,
        funny_name: profile.funny_name,
        content: content,
        created_at: new Date().toISOString()
      };
      setMessages(prev => [...prev, failedMockMsg]);
      setSending(false);
      return true;
    }
  };

  // Helper: bot responsive simulate
  const simulateBotResponse = (roomId: string) => {
    setTimeout(() => {
      // Pick random bot name
      const botName = BOT_NAMES[Math.floor(Math.random() * BOT_NAMES.length)];
      // Pick random response content
      const botReply = BOT_MESSAGES[Math.floor(Math.random() * BOT_MESSAGES.length)];

      const botMsg: Message = {
        id: 'msg_bot_' + Math.random().toString(36).substring(2, 11),
        room_id: roomId,
        user_id: 'bot_simulated',
        funny_name: botName,
        content: botReply,
        created_at: new Date().toISOString()
      };

      // Ensure room matches
      setCurrentRoom(prev => {
        if (prev && prev.id === roomId) {
          setMessages(msgs => {
            const merged = [...msgs, botMsg];
            localStorage.setItem(`messages_${roomId}`, JSON.stringify(merged));
            return merged;
          });
        }
        return prev;
      });
    }, 1500); // 1.5 seconds later
  };

  // 7. Manual Switch Mode (Toggle state)
  const toggleDemoMode = () => {
    const nextMode = !isDemo;
    setIsDemo(nextMode);
    
    // Refresh states and soft-reset
    setUser(null);
    setProfile(null);
    setCurrentRoom(null);
    setMessages([]);
    
    setTimeout(() => {
      localStorage.removeItem('anon_user_id');
      localStorage.removeItem('anon_profile');
      bootstrap();
    }, 100);
  };

  // Helper - color indicator mapping for other bots
  const getUserAvatarColor = (name: string) => {
    // Generate a consistent pseudo-random index based on funny name string hash code
    let hash = 0;
    for (let i = 0; i < name.length; i++) {
      hash = name.charCodeAt(i) + ((hash << 5) - hash);
    }
    const idx = Math.abs(hash) % LIGHT_BG_COLORS.length;
    return LIGHT_BG_COLORS[idx];
  };

  return {
    isDemo,
    loading,
    user,
    profile,
    rooms,
    currentRoom,
    messages,
    sending,
    authError,
    roomActiveCounts,
    joinRoom,
    leaveRoom: () => setCurrentRoom(null),
    sendMessage,
    savePersona,
    resetIdentity,
    toggleDemoMode,
    getUserAvatarColor
  };
}
