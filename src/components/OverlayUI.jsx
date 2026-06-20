'use client';

import React, { useState, useEffect } from 'react';
import { useKingdom } from '../lib/store';
import { useAudio } from '../hooks/useAudio';
import { Volume2, VolumeX, ShieldAlert, Calendar, HelpCircle, Upload, Check, Music } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export const OverlayUI = ({
  activeModal,
  closeModal,
  openAddWishModal,
  openAdmin
}) => {
  const {
    childName,
    birthdayDate,
    activeSection,
    setActiveSection,
    quality,
    setQuality,
    isMuted,
    setIsMuted,
    isCandleBlown,
    setIsCandleBlown,
    isCakeCut,
    setIsCakeCut,
    isKnifeEquipped,
    setIsKnifeEquipped,
    milestones,
    uploadBabyMedia
  } = useKingdom();

  const { playSound, playHappyBirthdayMelody } = useAudio();
  const [countdownText, setCountdownText] = useState('00:00:00:00');
  const [wishName, setWishName] = useState('');
  const [wishText, setWishText] = useState('');
  const [wishColor, setWishColor] = useState('#00f2fe');

  // Local uploads state
  const [uploadTargetId, setUploadTargetId] = useState('m1');

  useEffect(() => {
    const handleSecChange = (e) => {
      setActiveSection(e.detail);
    };
    window.addEventListener('change-section', handleSecChange);
    return () => window.removeEventListener('change-section', handleSecChange);
  }, [setActiveSection]);

  useEffect(() => {
    const interval = setInterval(() => {
      const target = new Date(birthdayDate).getTime();
      const now = new Date().getTime();
      const distance = target - now;

      if (distance < 0) {
        setCountdownText('00:00:00:00');
        return;
      }

      const d = Math.floor(distance / (1000 * 60 * 60 * 24));
      const h = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const m = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
      const s = Math.floor((distance % (1000 * 60)) / 1000);

      setCountdownText(
        `${String(d).padStart(2, '0')}d : ${String(h).padStart(2, '0')}h : ${String(m).padStart(2, '0')}m : ${String(s).padStart(2, '0')}s`
      );
    }, 1000);

    return () => clearInterval(interval);
  }, [birthdayDate]);

  const handleMuteToggle = () => {
    setIsMuted(!isMuted);
    playSound('pop');
  };

  const handleSectionNavigate = (dir) => {
    playSound('pop');
    let nextSec = activeSection;
    if (dir === 'next') {
      nextSec = Math.min(9, activeSection + 1);
    } else {
      nextSec = Math.max(0, activeSection - 1);
    }
    setActiveSection(nextSec);
  };

  // HTML5 Local File Upload parsing
  const handleLocalImageUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const base64Url = event.target.result;
      uploadBabyMedia(uploadTargetId, base64Url, 'image');
      playSound('sparkle');
    };
    reader.readAsDataURL(file);
  };

  const triggerCakeCut = () => {
    if (isCakeCut) return;
    playSound('slice');
    setIsCakeCut(true);
    setIsCandleBlown(true);

    setTimeout(() => {
      playSound('fireworks');
      playSound('confetti');
      playHappyBirthdayMelody();
    }, 400);
  };

  const sectionTitles = [
    '✨ The Magical Portal',
    '🎈 Balloon Sky Kingdom',
    '🎁 Mystery Milestone Gift Boxes',
    '🍭 Sweet Candy Land',
    '🌀 The Floating Monthly Timeline',
    '🖼️ Glowing Family Wall',
    '🦋 Glowing Butterfly Wishes Garden',
    '🎡 Continuous Birthday Carnival',
    '🎂 Giant Celebration Cake Centerpiece',
    '🕯️ Make a Wish Ceremony'
  ];

  return (
    <div className="absolute inset-0 pointer-events-none flex flex-col justify-between p-6 z-10 select-none">
      
      {/* HEADER HUD */}
      <div className="flex justify-between items-center w-full pointer-events-auto">
        <div className="flex gap-3 items-center">
          <button 
            onClick={handleMuteToggle}
            className="p-3 bg-black/50 hover:bg-black/80 rounded-full border border-white/10 text-white transition flex items-center justify-center shadow-lg cursor-pointer"
          >
            {isMuted ? <VolumeX className="w-5 h-5 text-magicPink" /> : <Volume2 className="w-5 h-5 text-dreamCyan" />}
          </button>
          
          <div className="bg-black/50 border border-white/10 px-4 py-1.5 rounded-full flex gap-2 text-xs font-semibold shadow-lg text-white/80">
            {['mobile', 'desktop', 'ultra'].map(q => (
              <button 
                key={q}
                onClick={() => { setQuality(q); playSound('pop'); }}
                className={`px-2.5 py-1 rounded-full transition uppercase text-[10px] ${quality === q ? 'bg-magicPurple text-white' : 'hover:text-white'}`}
              >
                {q}
              </button>
            ))}
          </div>
        </div>

        <div className="hidden md:flex bg-black/60 border border-royalGold/30 px-6 py-2 rounded-full items-center gap-2.5 shadow-2xl text-royalGold text-glow-gold font-bold font-cinematic text-sm tracking-widest">
          <Calendar className="w-4 h-4" />
          {countdownText}
        </div>

        <button 
          onClick={() => { openAdmin(); playSound('pop'); }}
          className="p-3 bg-black/50 hover:bg-black/80 rounded-full border border-white/10 text-white transition flex items-center justify-center shadow-lg hover:text-royalGold cursor-pointer"
        >
          <ShieldAlert className="w-5 h-5" />
        </button>
      </div>

      {/* BODY OVERLAYS */}
      <div className="flex-1 flex items-center justify-center pointer-events-none">
        
        {/* Intro */}
        {activeSection === 0 && (
          <div className="text-center max-w-xl px-4 flex flex-col items-center">
            <h2 className="text-xs uppercase tracking-[0.4em] text-white/60 font-cinematic mb-2">A Magical Portal Awaits</h2>
            <h1 className="text-4xl md:text-5xl font-black mb-4 uppercase tracking-wide font-cinematic bg-clip-text text-transparent bg-gradient-to-r from-royalGold via-magicPink to-dreamCyan">
              The First Orbit
            </h1>
            <p className="text-white/70 text-sm md:text-base font-light mb-8 max-w-md leading-relaxed">
              Touch the glowing golden spark on the candle wick to ignite the kingdom.
            </p>
          </div>
        )}

        {/* Dynamic media uploader overlay on Milestone Section */}
        {(activeSection === 1 || activeSection === 4) && (
          <div className="absolute top-[15%] pointer-events-auto bg-black/75 border border-white/10 p-4 rounded-3xl backdrop-blur-md shadow-2xl max-w-sm flex flex-col gap-2">
            <span className="text-[10px] uppercase font-bold text-dreamCyan tracking-wider">📷 Custom Baby Media Uploader</span>
            <div className="flex gap-2 items-center">
              <select 
                value={uploadTargetId}
                onChange={e => setUploadTargetId(e.target.value)}
                className="bg-white/5 border border-white/10 text-white text-[11px] p-1.5 rounded-lg focus:outline-none focus:border-dreamCyan"
              >
                {milestones.map(m => (
                  <option key={m.id} value={m.id} className="bg-kingdomDark">Month {m.month}</option>
                ))}
              </select>
              
              <label className="flex items-center gap-1.5 px-3 py-1.5 bg-dreamCyan/10 hover:bg-dreamCyan/20 text-dreamCyan text-[11px] font-bold rounded-lg border border-dreamCyan/30 cursor-pointer transition">
                <Upload className="w-3.5 h-3.5" />
                Select Photo
                <input type="file" accept="image/*" onChange={handleLocalImageUpload} className="hidden" />
              </label>
            </div>
            <span className="text-[9px] text-white/40">Select a month platform to inject real local baby photos!</span>
          </div>
        )}

        {/* Interactive Knife Equipped cutting centerpiece */}
        {(activeSection === 8 || activeSection === 9) && (
          <div className="absolute bottom-[20%] text-center pointer-events-auto flex flex-col items-center gap-4 max-w-md bg-black/40 border border-white/5 p-6 rounded-[32px] backdrop-blur-md shadow-2xl">
            <span className="text-royalGold text-glow-gold text-[10px] uppercase tracking-[0.3em] font-bold">The Royal Cake Slicing</span>
            <h2 className="text-xl font-bold uppercase text-white font-cinematic">FULL CAKE FOR {childName}</h2>
            <p className="text-xs text-white/60">Equip the glowing virtual Knife to cut the cake in half and play his favorite birthday melody!</p>
            
            {!isCakeCut ? (
              <div className="flex gap-3">
                <button 
                  onClick={() => { setIsKnifeEquipped(!isKnifeEquipped); playSound('pop'); }}
                  className={`px-6 py-2.5 rounded-full font-bold text-xs uppercase tracking-wider transition border ${isKnifeEquipped ? 'bg-royalGold text-black border-royalGold' : 'bg-white/10 text-white border-white/20 hover:bg-white/15'} cursor-pointer`}
                >
                  {isKnifeEquipped ? '🗡️ Knife Equipped (Tap Cake)' : '🗡️ Equip Cutting Knife'}
                </button>
                <button 
                  onClick={triggerCakeCut}
                  className="px-6 py-2.5 bg-gradient-to-r from-royalGold to-orange-500 hover:from-orange-500 hover:to-royalGold text-black font-black text-xs uppercase tracking-wider rounded-full shadow-lg transition cursor-pointer"
                >
                  ⚡ Cut Now
                </button>
              </div>
            ) : (
              <div className="flex flex-col items-center">
                <span className="text-glow-purple text-magicPurple text-lg font-black uppercase font-cinematic animate-pulse">🎂 CAKE SUCCESSFULY SLICED! 🎂</span>
                <span className="text-[10px] text-white/50 tracking-widest uppercase mt-1">Happy Birthday tune actively playing...</span>
              </div>
            )}
          </div>
        )}

      </div>

      {/* FOOTER NAVIGATION */}
      <div className="flex justify-between items-center w-full pointer-events-auto mt-auto">
        <div className="bg-black/50 border border-white/10 px-5 py-2.5 rounded-2xl max-w-sm hidden md:block shadow-lg">
          <span className="text-[10px] text-white/40 uppercase tracking-widest font-bold block">Current Kingdom Sector</span>
          <span className="text-xs text-white font-semibold font-cinematic uppercase tracking-wider block mt-0.5">
            {sectionTitles[activeSection] || 'Sector Explorer'}
          </span>
        </div>

        <div className="flex gap-3 items-center bg-black/50 border border-white/10 p-2 rounded-full shadow-2xl">
          <button 
            onClick={() => handleSectionNavigate('prev')}
            disabled={activeSection === 0}
            className="w-10 h-10 bg-white/5 hover:bg-white/10 rounded-full text-white/70 hover:text-white transition flex items-center justify-center disabled:opacity-30 cursor-pointer"
          >
            ←
          </button>
          
          <span className="text-xs font-semibold text-white/50 tracking-widest font-cinematic px-2">
            {activeSection + 1} / 10
          </span>

          <button 
            onClick={() => handleSectionNavigate('next')}
            disabled={activeSection === 9}
            className="w-10 h-10 bg-white/5 hover:bg-white/10 rounded-full text-white/70 hover:text-white transition flex items-center justify-center disabled:opacity-30 cursor-pointer"
          >
            →
          </button>
        </div>

        <div className="hidden lg:flex bg-black/50 border border-white/10 px-4 py-2.5 rounded-2xl items-center gap-2.5 shadow-lg text-xs text-white/60">
          <HelpCircle className="w-4 h-4 text-dreamCyan" />
          <span>DRAG MOUSE TO ROTATE CAMERAS</span>
        </div>
      </div>

      {/* POPUP MODAL CARDS */}
      <AnimatePresence>
        {(activeModal.type === 'memory' || activeModal.type === 'milestone') && (
          <div className="fixed inset-0 bg-[#030114]/80 backdrop-blur-sm flex items-center justify-center z-50 p-4 pointer-events-auto">
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="glass-panel w-full max-w-lg rounded-[32px] overflow-hidden p-6 relative border border-white/15 shadow-2xl"
            >
              <button 
                onClick={() => { closeModal(); playSound('pop'); }}
                className="absolute top-4 right-4 w-9 h-9 bg-black/40 border border-white/10 hover:bg-white/10 rounded-full text-white/80 hover:text-white flex items-center justify-center text-sm font-bold transition cursor-pointer"
              >
                ✕
              </button>

              <div className="w-full h-48 rounded-2xl overflow-hidden mb-5 border border-white/10 relative">
                <img 
                  src={activeModal.data.photoUrl} 
                  alt={activeModal.data.title}
                  className="w-full h-full object-cover"
                />
              </div>

              <h2 className="text-2xl font-black text-white font-cinematic tracking-wide uppercase mb-2">
                {activeModal.data.title}
              </h2>
              
              <p className="text-white/70 text-sm leading-relaxed mb-6 font-light">
                {activeModal.data.description}
              </p>

              <button 
                onClick={() => { closeModal(); playSound('pop'); }}
                className="w-full bg-gradient-to-r from-magicPurple to-dreamCyan text-white font-extrabold uppercase py-3.5 rounded-xl text-xs tracking-wider transition cursor-pointer"
              >
                CLOSE MEMORY VAULT 🌌
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
};
