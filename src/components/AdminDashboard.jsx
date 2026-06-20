'use client';

import React, { useState } from 'react';
import { useKingdom } from '../lib/store';
import { useAudio } from '../hooks/useAudio';
import { ShieldCheck, Check, Trash2, Lock, ShieldAlert } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export const AdminDashboard = ({ isOpen, onClose }) => {
  const {
    childName,
    setChildName,
    birthdayDate,
    setBirthdayDate,
    milestones,
    updateMilestones,
    familyMembers,
    updateFamilyMembers,
    wishes,
    approveWish,
    deleteWish
  } = useKingdom();

  const { playSound } = useAudio();
  const [activeTab, setActiveTab] = useState('details');

  // --- ADMIN PASSCODE LOCK SCREEN SECURITY ---
  // Default PIN: '1825' (representing Kannaya's birth date July 18, 2025!)
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState(false);

  if (!isOpen) return null;

  const handlePinSubmit = (e) => {
    e.preventDefault();
    if (pinInput === '1825') {
      playSound('chime');
      setIsUnlocked(true);
      setPinError(false);
      setPinInput('');
    } else {
      playSound('slice'); // Error buzz
      setPinError(true);
      setPinInput('');
      setTimeout(() => setPinError(false), 2000);
    }
  };

  const handleNameChange = (e) => {
    setChildName(e.target.value.toUpperCase());
  };

  const handleDateChange = (e) => {
    setBirthdayDate(new Date(e.target.value).toISOString());
  };

  const handleMilestoneUpdate = (idx, field, value) => {
    const updated = [...milestones];
    updated[idx] = { ...updated[idx], [field]: value };
    updateMilestones(updated);
  };

  const handleFamilyUpdate = (idx, field, value) => {
    const updated = [...familyMembers];
    updated[idx] = { ...updated[idx], [field]: value };
    updateFamilyMembers(updated);
  };

  const handleExitAdmin = () => {
    setIsUnlocked(false);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-[#030114]/90 backdrop-blur-md z-[9999] flex items-center justify-center p-4 md:p-8 overflow-y-auto pointer-events-auto">
      
      <AnimatePresence mode="wait">
        
        {!isUnlocked ? (
          <motion.div 
            key="lock-screen"
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            className="glass-panel w-full max-w-md rounded-[32px] p-8 border border-royalGold/20 shadow-[0_0_50px_rgba(251,197,49,0.15)] text-center flex flex-col items-center relative"
          >
            <div className="w-16 h-16 bg-gradient-to-tr from-royalGold to-yellow-300 rounded-full flex items-center justify-center shadow-2xl border border-white/10 mb-4 animate-pulse">
              <Lock className="w-6 h-6 text-[#030114]" />
            </div>

            <span className="text-royalGold text-glow-gold text-[10px] uppercase tracking-[0.4em] font-bold block mb-1">Secure Core Gateway</span>
            <h2 className="text-2xl font-black uppercase font-cinematic text-white mb-2">ADMIN VERIFICATION</h2>
            <p className="text-white/50 text-xs mb-6 max-w-xs leading-relaxed">
              This panel is protected. Enter the 4-digit PIN (Default is <strong className="text-royalGold">1825</strong> - Kannaya's Birth Date) to unlock the command deck.
            </p>

            <form onSubmit={handlePinSubmit} className="space-y-4 w-full">
              <input 
                type="password" 
                maxLength={4}
                required
                value={pinInput}
                onChange={e => setPinInput(e.target.value.replace(/\D/g, ''))}
                placeholder="• • • •" 
                className="w-full bg-white/5 border border-white/10 px-4 py-3 rounded-xl text-center text-2xl tracking-[1em] text-white focus:outline-none focus:border-royalGold font-black" 
              />

              {pinError && (
                <div className="text-rose-500 text-xs font-bold flex items-center gap-1.5 justify-center">
                  <ShieldAlert className="w-4 h-4 animate-bounce" /> ACCESS DENIED • INVALID PIN
                </div>
              )}

              <div className="flex gap-3 pt-2">
                <button 
                  type="button"
                  onClick={onClose}
                  className="flex-1 py-3 border border-white/10 rounded-xl text-white font-bold text-xs uppercase tracking-widest transition hover:bg-white/5 cursor-pointer"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  className="flex-1 py-3 bg-gradient-to-r from-royalGold to-yellow-600 text-black font-black rounded-xl text-xs uppercase tracking-widest transition hover:scale-105 active:scale-95 cursor-pointer"
                >
                  Verify Key
                </button>
              </div>
            </form>
          </motion.div>
        ) : (
          <motion.div 
            key="dashboard"
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="glass-panel w-full max-w-4xl rounded-[36px] overflow-hidden flex flex-col md:flex-row h-full max-h-[85vh] border border-royalGold/20 shadow-2xl"
          >
            {/* Left Nav */}
            <div className="w-full md:w-64 bg-black/40 border-r border-white/5 p-6 flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-2 mb-8">
                  <ShieldCheck className="w-6 h-6 text-royalGold" />
                  <span className="font-cinematic font-extrabold tracking-wider text-sm uppercase text-white">Kingdom Panel</span>
                </div>

                <nav className="space-y-2">
                  <button 
                    onClick={() => { setActiveTab('details'); playSound('pop'); }}
                    className={`w-full text-left px-4 py-3 rounded-xl text-xs font-bold tracking-wider uppercase transition ${activeTab === 'details' ? 'bg-royalGold text-black' : 'text-white/60 hover:text-white hover:bg-white/5'}`}
                  >
                    ⚙️ Core Details
                  </button>
                  <button 
                    onClick={() => { setActiveTab('milestones'); playSound('pop'); }}
                    className={`w-full text-left px-4 py-3 rounded-xl text-xs font-bold tracking-wider uppercase transition ${activeTab === 'milestones' ? 'bg-royalGold text-black' : 'text-white/60 hover:text-white hover:bg-white/5'}`}
                  >
                    🌀 Month Timeline
                  </button>
                  <button 
                    onClick={() => { setActiveTab('family'); playSound('pop'); }}
                    className={`w-full text-left px-4 py-3 rounded-xl text-xs font-bold tracking-wider uppercase transition ${activeTab === 'family' ? 'bg-royalGold text-black' : 'text-white/60 hover:text-white hover:bg-white/5'}`}
                  >
                    🖼️ Family Gallery
                  </button>
                  <button 
                    onClick={() => { setActiveTab('wishes'); playSound('pop'); }}
                    className={`w-full text-left px-4 py-3 rounded-xl text-xs font-bold tracking-wider uppercase transition ${activeTab === 'wishes' ? 'bg-royalGold text-black' : 'text-white/60 hover:text-white hover:bg-white/5'}`}
                  >
                    🦋 Guest Wishes
                  </button>
                </nav>
              </div>

              <button 
                onClick={handleExitAdmin}
                className="w-full py-3 border border-white/10 hover:bg-white/5 rounded-xl text-white font-bold text-xs uppercase tracking-widest transition cursor-pointer"
              >
                LOCK & EXIT ✕
              </button>
            </div>

            {/* Right Editor Panel */}
            <div className="flex-1 p-6 md:p-8 overflow-y-auto">
              
              {activeTab === 'details' && (
                <div className="space-y-6">
                  <div>
                    <h2 className="text-xl font-extrabold uppercase font-cinematic mb-1">Core details</h2>
                    <p className="text-xs text-white/50">Edit the primary settings, names, and countdown timers globally.</p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-[10px] uppercase tracking-widest text-white/50 mb-2 font-bold">Child's Name</label>
                      <input 
                        type="text" 
                        value={childName}
                        onChange={handleNameChange}
                        className="w-full bg-white/5 border border-white/10 px-4 py-3 rounded-xl text-sm font-bold text-white focus:outline-none" 
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] uppercase tracking-widest text-white/50 mb-2 font-bold">Countdown Date</label>
                      <input 
                        type="datetime-local" 
                        onChange={handleDateChange}
                        className="w-full bg-white/5 border border-white/10 px-4 py-3 rounded-xl text-sm text-white focus:outline-none" 
                      />
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'milestones' && (
                <div className="space-y-6">
                  <div>
                    <h2 className="text-xl font-extrabold uppercase font-cinematic mb-1">Milestone islands logs</h2>
                    <p className="text-xs text-white/50">Modify titles, descriptions, or remote image URLs.</p>
                  </div>

                  <div className="space-y-4 max-h-[50vh] overflow-y-auto pr-2">
                    {milestones.map((m, idx) => (
                      <div key={m.id} className="p-4 border border-white/5 rounded-2xl bg-white/5 space-y-3">
                        <span className="text-xs font-bold text-royalGold">Platform {m.month}</span>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <input 
                            type="text" 
                            value={m.title}
                            onChange={(e) => handleMilestoneUpdate(idx, 'title', e.target.value)}
                            className="bg-black/40 border border-white/10 px-3 py-2 rounded-xl text-xs text-white"
                          />
                          <input 
                            type="text" 
                            value={m.photoUrl}
                            onChange={(e) => handleMilestoneUpdate(idx, 'photoUrl', e.target.value)}
                            className="bg-black/40 border border-white/10 px-3 py-2 rounded-xl text-xs text-white"
                          />
                        </div>
                        <textarea 
                          value={m.description}
                          onChange={(e) => handleMilestoneUpdate(idx, 'description', e.target.value)}
                          rows={2}
                          className="w-full bg-black/40 border border-white/10 px-3 py-2 rounded-xl text-xs text-white"
                        />
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {activeTab === 'family' && (
                <div className="space-y-6">
                  <div>
                    <h2 className="text-xl font-extrabold uppercase font-cinematic mb-1">Family portraits and messages</h2>
                  </div>

                  <div className="space-y-4 max-h-[50vh] overflow-y-auto pr-2">
                    {familyMembers.map((f, idx) => (
                      <div key={f.id} className="p-4 border border-white/5 rounded-2xl bg-white/5 space-y-3">
                        <span className="text-xs font-bold text-royalGold">{f.relation}</span>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <input 
                            type="text" 
                            value={f.name}
                            onChange={(e) => handleFamilyUpdate(idx, 'name', e.target.value)}
                            className="bg-black/40 border border-white/10 px-3 py-2 rounded-xl text-xs text-white"
                          />
                          <input 
                            type="text" 
                            value={f.photoUrl}
                            onChange={(e) => handleFamilyUpdate(idx, 'photoUrl', e.target.value)}
                            className="bg-black/40 border border-white/10 px-3 py-2 rounded-xl text-xs text-white"
                          />
                        </div>
                        <textarea 
                          value={f.message}
                          onChange={(e) => handleFamilyUpdate(idx, 'message', e.target.value)}
                          rows={2}
                          className="w-full bg-black/40 border border-white/10 px-3 py-2 rounded-xl text-xs text-white"
                        />
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {activeTab === 'wishes' && (
                <div className="space-y-6">
                  <div>
                    <h2 className="text-xl font-extrabold uppercase font-cinematic mb-1">Manage butterfly guestbook wishes</h2>
                  </div>

                  <div className="space-y-3 max-h-[50vh] overflow-y-auto pr-2">
                    {wishes.map((w) => (
                      <div key={w.id} className="p-4 border border-white/5 rounded-2xl bg-white/5 flex items-center justify-between gap-4">
                        <div className="flex-1">
                          <span className="font-bold text-xs" style={{ color: w.color }}>{w.author}</span>
                          <p className="text-white/70 text-xs mt-1">"{w.message}"</p>
                        </div>
                        <div className="flex gap-2">
                          {!w.approved && (
                            <button 
                              onClick={() => { approveWish(w.id); playSound('sparkle'); }}
                              className="p-2 bg-emerald-500/20 hover:bg-emerald-500/40 border border-emerald-500/30 rounded-xl text-emerald-400 transition"
                            >
                              <Check className="w-4 h-4" />
                            </button>
                          )}
                          <button 
                            onClick={() => { deleteWish(w.id); playSound('pop'); }}
                            className="p-2 bg-rose-500/20 hover:bg-rose-500/40 border border-rose-500/30 rounded-xl text-rose-400 transition"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

            </div>
          </motion.div>
        )}
        
      </AnimatePresence>

    </div>
  );
};
