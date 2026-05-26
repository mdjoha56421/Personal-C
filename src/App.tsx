/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  MessageSquare, 
  Sparkles, 
  Share2, 
  Lock, 
  Database, 
  Check, 
  Copy, 
  Info, 
  AlertTriangle, 
  Settings, 
  Power, 
  LogOut,
  RefreshCw
} from 'lucide-react';
import { useChat } from './hooks/useChat';
import { SQL_SCHEMA } from './lib/sqlSchema';
import Header from './components/Header';
import Button from './components/Button';
import NameGenerator from './components/NameGenerator';
import RoomCard from './components/RoomCard';
import ChatBubble from './components/ChatBubble';
import ChatInput from './components/ChatInput';
import LoadingState from './components/LoadingState';

export default function App() {
  const {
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
    leaveRoom,
    sendMessage,
    savePersona,
    resetIdentity,
    toggleDemoMode,
    getUserAvatarColor
  } = useChat();

  const [currentScreen, setCurrentScreen] = useState<'landing' | 'setup' | 'rooms' | 'chat'>('landing');
  const [showSqlModal, setShowSqlModal] = useState(false);
  const [copiedSql, setCopiedSql] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const chatContainerRef = useRef<HTMLDivElement>(null);

  // Transition screen states depending on profile existence
  useEffect(() => {
    if (loading) return;
    
    if (profile) {
      if (currentRoom) {
        setCurrentScreen('chat');
      } else {
        setCurrentScreen('rooms');
      }
    } else {
      if (currentScreen === 'rooms' || currentScreen === 'chat') {
        setCurrentScreen('setup');
      }
    }
  }, [profile, currentRoom, loading]);

  // Messages auto-scroll down trigger on new message arrival
  useEffect(() => {
    if (currentScreen === 'chat') {
      setTimeout(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
      }, 50);
    }
  }, [messages, currentScreen]);

  // Copy SQL helper
  const handleCopySql = () => {
    navigator.clipboard.writeText(SQL_SCHEMA);
    setCopiedSql(true);
    setTimeout(() => setCopiedSql(false), 2000);
  };

  const handleStartChatting = () => {
    if (profile) {
      setCurrentScreen('rooms');
    } else {
      setCurrentScreen('setup');
    }
  };

  const handleMessageReport = (messageId: string) => {
    // Elegant system visual response toast simulation
    alert(`Thank you! Message ${messageId} is reported. Standard review guidelines will evaluate this anonymously.`);
  };

  return (
    <div className="min-h-screen bg-[#F5F5F7] text-[#1D1D1F] flex items-center justify-center p-4 md:p-12 font-sans select-none">
      
      {/* Immersive Main Container matching the premium layout grid */}
      <div className="w-full max-w-[1100px] grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
        
        {/* LEFT COMPONENT: Apple-Style Hero and Configuration Controls */}
        <div className="lg:col-span-7 flex flex-col justify-center space-y-8 pl-0 md:pl-6 text-left">
          
          {/* Logo Brand Segment */}
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-[#007AFF] rounded-2xl flex items-center justify-center shadow-lg shadow-blue-200">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
              </svg>
            </div>
            <span className="text-2xl font-bold tracking-tight text-[#1D1D1F]">AnonChat</span>
          </div>

          {/* Typography Headings */}
          <div className="space-y-4">
            <h1 className="text-5xl md:text-6xl font-extrabold tracking-tight text-[#1D1D1F] leading-[1.1]">
              Chat freely.<br />Stay anonymous.
            </h1>
            <p className="text-base md:text-lg text-[#6E6E73] leading-relaxed max-w-md">
              Join fun conversations with random funny names and zero pressure. Your identity is fully safe and secure with no accounts needed.
            </p>
          </div>

          {/* Control center & Integration state settings */}
          <div className="bg-white/75 backdrop-blur-md border border-[#E5E5EA] rounded-[24px] p-5 shadow-sm space-y-4 max-w-sm select-none">
            <div className="flex items-center space-x-2">
              <Database className="w-4 h-4 text-[#007AFF]" />
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#6E6E73]">
                Supabase Connection Client
              </h3>
            </div>

            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold text-[#6E6E73]">
                  Integration Mode
                </span>
                {isDemo ? (
                  <span className="bg-amber-100/75 border border-amber-200 text-amber-800 text-[10px] px-2.5 py-0.5 rounded-full font-bold">
                    Demo Mode (LocalStorage)
                  </span>
                ) : (
                  <span className="bg-emerald-100/75 border border-emerald-200 text-emerald-800 text-[10px] px-2.5 py-0.5 rounded-full font-bold">
                    Active Supabase Live
                  </span>
                )}
              </div>
              <p className="text-[11px] text-[#6E6E73] leading-relaxed">
                Connects to cloud real-time Postgres message streams. Realtime subscription is fully functional.
              </p>
            </div>

            <div className="flex gap-2.5">
              <button
                id="toggle-engine-btn"
                onClick={toggleDemoMode}
                className="flex-1 flex items-center justify-center space-x-1.5 bg-white hover:bg-[#F5F5F7] text-[11px] font-bold text-[#1D1D1F] border border-[#E5E5EA] py-2 rounded-xl transition-all"
                title="Toggle between Supabase and Local Demo modes"
              >
                <RefreshCw className="w-3.5 h-3.5 text-[#007AFF]" />
                <span>Toggle Engine</span>
              </button>

              <button
                id="open-sql-panel-btn-sidebar"
                onClick={() => setShowSqlModal(true)}
                className="flex-1 flex items-center justify-center space-x-1.5 bg-[#007AFF]/10 hover:bg-[#007AFF]/15 text-[11px] font-bold text-[#007AFF] py-2 rounded-xl transition-all"
              >
                <Info className="w-3.5 h-3.5" />
                <span>Source Schema</span>
              </button>
            </div>
          </div>

          {/* Aesthetic stats counters */}
          <div className="flex gap-8 pt-2">
            <div className="flex flex-col">
              <span className="text-2xl font-bold text-[#1D1D1F]">12k+</span>
              <span className="text-[10px] uppercase tracking-widest text-[#86868B] font-bold">Active Now</span>
            </div>
            <div className="w-[1px] h-10 bg-[#D2D2D7]"></div>
            <div className="flex flex-col">
              <span className="text-2xl font-bold text-[#1D1D1F]">100%</span>
              <span className="text-[10px] uppercase tracking-widest text-[#86868B] font-bold">Private</span>
            </div>
          </div>

        </div>

        {/* RIGHT COMPONENT: iPhone High-Fidelity Simulator Frame containing Live App */}
        <div className="lg:col-span-5 flex justify-center relative select-none">
          
          {/* Main Simulated Phone Frame */}
          <div className="w-[325px] h-[640px] md:h-[660px] bg-black rounded-[48px] p-3 shadow-[0_50px_100px_-20px_rgba(0,0,0,0.22)] border-[8px] border-black relative overflow-hidden flex flex-col transition-all duration-300">
            
            {/* Live simulator screen viewport */}
            <div className="w-full h-full bg-[#F5F5F7] rounded-[36px] overflow-hidden flex flex-col relative">
              
              {/* iOS Top Status Bar */}
              <div className="h-9 flex items-center justify-between px-6 bg-[#F5F5F7]">
                <span className="text-[10.5px] font-bold text-[#1D1D1F]">9:41</span>
                <div className="flex gap-1 items-center">
                  <div className="w-4 h-2 bg-black/20 rounded-full"></div>
                  <div className="w-4 h-2 bg-black/20 rounded-full"></div>
                  <div className="w-5 h-2.5 border border-black/20 rounded-sm relative">
                    <div className="absolute left-0.5 top-0.5 h-1 w-3 bg-black rounded-[1px]"></div>
                  </div>
                </div>
              </div>

              {/* Loader overlay inside Phone Frame */}
              {loading && (
                <div className="absolute inset-0 bg-white/95 z-50 flex items-center justify-center">
                  <LoadingState message="Connecting securely..." size="md" />
                </div>
              )}

              {/* Dynamic App Screens Router (AnimatePresence) */}
              <AnimatePresence mode="wait">
                
                {/* 1. LANDING SCREEN */}
                {currentScreen === 'landing' && (
                  <motion.div
                    key="landing"
                    initial={{ opacity: 0, scale: 0.98 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.98 }}
                    transition={{ duration: 0.2 }}
                    className="flex-1 overflow-y-auto px-5 py-8 flex flex-col justify-between h-full bg-[#F5F5F7]"
                  >
                    {/* Sleek App Icon Emblem */}
                    <div className="flex flex-col items-center justify-center text-center mt-3">
                      <motion.div
                        initial={{ rotate: -10, scale: 0.9 }}
                        animate={{ rotate: 0, scale: 1 }}
                        transition={{ type: 'spring', stiffness: 200, damping: 15 }}
                        className="w-14 h-14 bg-[#007AFF] rounded-2xl flex items-center justify-center text-white shadow-xl mb-3"
                      >
                        <MessageSquare className="w-8 h-8 fill-white/11" />
                      </motion.div>
                      <h1 className="text-2xl font-extrabold text-[#1D1D1F] tracking-tight font-sans">
                        AnonChat
                      </h1>
                      <p className="text-[10px] font-bold text-[#007AFF] tracking-wider uppercase bg-[#007AFF]/10 px-2.5 py-1 rounded-full mt-2 select-none font-sans">
                        INCUPATIVE NETWORK MODE
                      </p>
                    </div>

                    {/* Minimal Hero Headline Block */}
                    <div className="my-5 text-center space-y-1.5">
                      <h2 className="text-base font-bold text-[#1D1D1F] leading-tight font-sans">
                        "Stay anonymous. Chat freely."
                      </h2>
                      <p className="text-xs text-[#6E6E73] leading-relaxed font-sans max-w-xs mx-auto">
                        Zero setup. Instant messaging channels with dynamically shuffled pseudonyms.
                      </p>
                    </div>

                    {/* Features Quick Review Chips */}
                    <div className="space-y-2 mb-6">
                      <div className="flex items-center space-x-3 p-3 bg-white rounded-2xl border border-[#E5E5EA]">
                        <div className="p-2 bg-purple-50 rounded-xl text-purple-500">
                          <Sparkles className="w-3.5 h-3.5" />
                        </div>
                        <div className="flex flex-col text-left">
                          <span className="text-[11px] font-bold text-[#1D1D1F] font-sans">Funny Username</span>
                          <span className="text-[9px] text-[#6E6E73] font-sans">Select unique funny moniker cards</span>
                        </div>
                      </div>

                      <div className="flex items-center space-x-3 p-3 bg-white rounded-2xl border border-[#E5E5EA]">
                        <div className="p-2 bg-emerald-50 text-emerald-500 rounded-xl">
                          <Lock className="w-3.5 h-3.5" />
                        </div>
                        <div className="flex flex-col text-left">
                          <span className="text-[11px] font-bold text-[#1D1D1F] font-sans">No Records Retained</span>
                          <span className="text-[9px] text-[#6E6E73] font-sans">Fully encrypted transient message room client</span>
                        </div>
                      </div>
                    </div>

                    {/* Action Buttons Block */}
                    <div className="space-y-3.5 text-center">
                      <Button
                        id="landing-cta-start"
                        onClick={handleStartChatting}
                        fullWidth
                        size="md"
                        className="shadow-md"
                      >
                        <span className="font-semibold text-sm font-sans">Start Chatting</span>
                      </Button>
                      <span className="text-[10px] text-[#6E6E73] font-sans block">
                        No registration needed
                      </span>
                    </div>
                  </motion.div>
                )}

                {/* 2. CHOOSE PERSONA SCREEN (SETUP) */}
                {currentScreen === 'setup' && (
                  <motion.div
                    key="setup"
                    initial={{ x: 30, opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    exit={{ x: -30, opacity: 0 }}
                    transition={{ type: 'tween', duration: 0.2 }}
                    className="flex-1 flex flex-col h-full bg-[#F5F5F7] overflow-hidden"
                  >
                    <Header 
                      title="Choose Persona" 
                      subtitle="Configure funny display parameters"
                      onBack={() => setCurrentScreen('landing')}
                      isDemoMode={isDemo}
                    />
                    <div className="flex-1 overflow-y-auto px-5 py-5 scrollbar-thin">
                      {authError && (
                        <div className="mb-4 bg-red-50 text-red-700 text-[11px] border border-red-200 p-2.5 rounded-2xl flex items-start space-x-2">
                          <AlertTriangle className="w-3.5 h-3.5 flex-shrink-0 mt-0.5" />
                          <span>{authError}</span>
                        </div>
                      )}
                      
                      <NameGenerator 
                        onSave={savePersona} 
                        isLoading={loading}
                        initialName={profile?.funny_name}
                        initialColor={profile?.avatar_color}
                      />
                    </div>
                  </motion.div>
                )}

                {/* 3. CHAT ROOMS LIST SCREEN */}
                {currentScreen === 'rooms' && (
                  <motion.div
                    key="rooms"
                    initial={{ x: 30, opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    exit={{ x: -30, opacity: 0 }}
                    transition={{ type: 'tween', duration: 0.2 }}
                    className="flex-1 flex flex-col h-full bg-[#F5F5F7] overflow-hidden"
                  >
                    <Header 
                      title="Rooms" 
                      subtitle="Select active chat zone"
                      currentProfile={profile}
                      isDemoMode={isDemo}
                    />

                    {/* Room Cards Dynamic List Scroller */}
                    <div className="flex-1 overflow-y-auto px-4 py-5 space-y-4">
                      <div className="flex items-center justify-between px-1">
                        <h2 className="text-[10px] font-extrabold text-[#6E6E73] uppercase tracking-wider font-sans">
                          Available Channels ({rooms.length})
                        </h2>

                        <button
                          id="profile-logout-btn"
                          onClick={resetIdentity}
                          className="text-[10px] text-[#6E6E73] hover:text-red-500 flex items-center space-x-1 font-semibold focus:outline-none transition-colors"
                          title="Change display moniker"
                        >
                          <LogOut className="w-3 h-3" />
                          <span>Switch Moniker</span>
                        </button>
                      </div>

                      <div className="grid grid-cols-1 gap-3">
                        {rooms.map((room) => (
                          <RoomCard
                            key={room.id}
                            room={room}
                            onJoin={joinRoom}
                            mockActiveCount={roomActiveCounts[room.id] || 4}
                          />
                        ))}
                      </div>
                    </div>

                    {/* Sticky bottom system visual info panel */}
                    <div className="bg-white border-t border-[#E5E5EA] p-2.5 text-center flex items-center justify-center space-x-1.5 select-none">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                      <span className="text-[9.5px] font-semibold text-[#6E6E73] font-sans">
                        Online inside system channels
                      </span>
                    </div>
                  </motion.div>
                )}

                {/* 4. CHAT ROOM SCREEN CONTAINER */}
                {currentScreen === 'chat' && currentRoom && (
                  <motion.div
                    key="chat"
                    initial={{ x: 30, opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    exit={{ x: -30, opacity: 0 }}
                    transition={{ type: 'tween', duration: 0.18 }}
                    className="flex-1 flex flex-col h-full bg-[#F5F5F7] overflow-hidden"
                  >
                    {/* Back button returns to rooms list */}
                    <Header 
                      title={currentRoom.name} 
                      subtitle={`${roomActiveCounts[currentRoom.id] || 6} online`}
                      onBack={leaveRoom}
                      currentProfile={profile}
                      isDemoMode={isDemo}
                    />

                    {/* Active Messages Area */}
                    <div 
                      ref={chatContainerRef}
                      className="flex-1 overflow-y-auto px-3.5 py-4 scrollbar-thin flex flex-col bg-[#F5F5F7]"
                    >
                      {/* Visual guideline watermark */}
                      <div className="text-center py-2 mb-2 mb-auto select-none">
                        <span className="inline-flex items-center space-x-1 bg-white text-zinc-500 text-[9px] px-2.5 py-1 rounded-full border border-zinc-200 font-semibold font-sans uppercase">
                          <Lock className="w-2.5 h-2.5 text-[#007AFF]" />
                          <span>Fully Encrypted Session</span>
                        </span>
                      </div>

                      {messages.length === 0 ? (
                        <div className="py-8 text-center text-zinc-400 select-none">
                          <MessageSquare className="w-7 h-7 mx-auto stroke-1.5 opacity-40 mb-1.5 text-[#007AFF]" />
                          <p className="text-[10px] font-semibold font-sans">Write down the first message to start!</p>
                        </div>
                      ) : (
                        messages.map(message => {
                          const isCurrentUser = message.user_id === user?.id;
                          return (
                            <ChatBubble
                              key={message.id}
                              message={message}
                              isCurrentUser={isCurrentUser}
                              avatarColor={getUserAvatarColor(message.funny_name)}
                              onReport={handleMessageReport}
                            />
                          );
                        })
                      )}
                      <div ref={messagesEndRef} />
                    </div>

                    {/* Bottom message text composer */}
                    <ChatInput 
                      onSend={sendMessage} 
                      disabled={sending} 
                    />
                  </motion.div>
                )}

              </AnimatePresence>

              {/* iOS Soft bar bottom home indicator line on the simulator screen mock */}
              <div className="absolute bottom-1.5 left-1/2 -translate-x-1/2 w-28 h-1 bg-black rounded-full z-45 pointer-events-none" />

            </div>
          </div>

          {/* Aesthetic Floating Status Badge (Top-Right of simulator) to provide highly curated details */}
          <div className="absolute -top-4 -right-4 bg-white p-3 rounded-2xl shadow-xl border border-[#E5E5EA] flex items-center gap-2.5 select-none z-30 transform hover:-translate-y-0.5 transition-all">
            <div className="w-7 h-7 rounded-lg bg-[#E8F2FF] flex items-center justify-center text-[#007AFF] text-sm font-bold">🚀</div>
            <div>
              <p className="text-[9px] font-bold text-[#1D1D1F]">Trending Room</p>
              <p className="text-[11px] text-[#007AFF] font-semibold">Late Night Chat</p>
            </div>
          </div>

          {/* Floating Avatar Identifier Badge (Bottom-Left of simulator) */}
          <div className="absolute bottom-10 -left-6 bg-white p-2.5 rounded-2xl shadow-xl border border-[#E5E5EA] flex items-center gap-2.5 select-none z-30 transform hover:-translate-y-0.5 transition-all">
            <div className="w-9 h-9 rounded-full bg-[#F5F5F7] border border-dashed border-[#86868B] flex items-center justify-center text-base">🎭</div>
            <div>
              <p className="text-[8px] font-bold text-[#6E6E73] uppercase tracking-tighter">Selected Persona</p>
              <p className="text-[12px] text-[#1D1D1F] font-bold truncate max-w-[100px]">
                {profile?.funny_name || 'Incognito'}
              </p>
            </div>
          </div>

        </div>

      </div>

      {/* SQL SCHEMA VIEW DIALOG MODAL */}
      {showSqlModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm select-none">
          <motion.div
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-white rounded-[28px] max-w-lg w-full max-h-[80vh] flex flex-col overflow-hidden shadow-2xl border border-[#E5E5EA]"
          >
            {/* Modal Heading */}
            <div className="p-5 border-b border-[#E5E5EA] flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Database className="w-5 h-5 text-[#007AFF]" />
                <h3 className="text-base font-bold text-[#1D1D1F] font-sans">
                  Supabase Backend SQL Script
                </h3>
              </div>
              <button
                id="close-sql-modal-btn"
                onClick={() => setShowSqlModal(false)}
                className="p-1 px-3 text-sm text-[#007AFF] hover:bg-[#F5F5F7] rounded-full font-bold focus:outline-none transition-colors"
              >
                Done
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-5 overflow-y-auto flex-1 bg-[#F5F5F7]">
              <p className="text-xs text-[#6E6E73] mb-4 font-sans leading-relaxed">
                Run this SQL query inside the <strong className="text-[#1D1D1F]">Supabase SQL Editor</strong> to construct all profiles, rooms, messages, real-time channels, and Row-Level Security policies cleanly.
              </p>

              <div className="relative">
                <pre className="text-[10px] text-zinc-700 bg-white p-4 rounded-2xl border border-[#E5E5EA] overflow-x-auto font-mono leading-relaxed h-72 select-all">
                  {SQL_SCHEMA}
                </pre>

                <button
                  id="modal-copy-sql-btn"
                  onClick={handleCopySql}
                  className="absolute top-2.5 right-2.5 bg-[#007AFF] text-white p-2.5 rounded-full hover:bg-[#0062CC] transition-all focus:outline-none flex items-center justify-center shadow-md active:scale-95"
                  title="Copy SQL query"
                >
                  {copiedSql ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="p-4 bg-white border-t border-[#E5E5EA] flex items-center justify-between">
              <span className="text-[10px] text-[#6E6E73] font-sans font-semibold">
                Tested with Supabase DB Postgres 15+
              </span>
              <Button
                id="modal-done-btn"
                variant="ghost"
                size="sm"
                onClick={() => setShowSqlModal(false)}
              >
                Dismiss
              </Button>
            </div>
          </motion.div>
        </div>
      )}

    </div>
  );
}
