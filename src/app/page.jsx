'use client';

import React, { useState, useEffect, useRef } from 'react';
import { KingdomProvider, useKingdom } from '../lib/store';
import { useAudio } from '../hooks/useAudio';
import { SceneContainer } from '../components/SceneContainer';
import { AdminDashboard } from '../components/AdminDashboard';
import { 
  Volume2, VolumeX, ShieldAlert, Calendar, Sparkles, 
  ArrowRight, ArrowLeft, Image as ImageIcon, ShieldCheck, Eye, Heart, Star, Music
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

// Cryptographic Secret key matching our encrypt.js tool
const SECRET_KEY = 'KANNAYA_SECRET_MAGIC_KEY';

export default function Home() {
  return (
    <KingdomProvider>
      <FivePageKingdomContent />
    </KingdomProvider>
  );
}

const FivePageKingdomContent = () => {
  const {
    childName,
    birthdayDate,
    milestones,
    isMuted,
    setIsMuted,
    isCakeCut,
    setIsCakeCut,
    isKnifeEquipped,
    setIsKnifeEquipped,
    volume
  } = useKingdom();

  const { playSound, playHappyBirthdayMelody } = useAudio();
  const [currentPage, setCurrentPage] = useState(1);
  const [adminOpen, setAdminOpen] = useState(false);
  
  // Dynamic Decrypted Images storage
  const [dynamicMemories, setDynamicMemories] = useState([]);
  const [selectedMemoryUrl, setSelectedMemoryUrl] = useState(null);

  // Secure Decrypted Left & Right portraits for Page 5
  const [leftPortraitUrl, setLeftPortraitUrl] = useState('');
  const [rightPortraitUrl, setRightPortraitUrl] = useState('');

  // Music timing states for cutting cake
  const [songTimeLeft, setSongTimeLeft] = useState(20);
  const [songActive, setSongActive] = useState(false);
  const timerRef = useRef(null);

  // --- RE-ENGINEERED CAKE STATES ---
  // cakePhase can be: 'candle-lit' | 'sliced'
  const [cakePhase, setCakePhase] = useState('candle-lit');
  const [isSlashing, setIsSlashing] = useState(false);
  
  // Slicing Grand Finale Overlay Modal trigger (Page 4 requirement!)
  const [showCakeCutFinale, setShowCakeCutFinale] = useState(false);

  // Helper to Decrypt secure image from public/uploads folder dynamically
  const decryptData = (base64Str) => {
    try {
      const raw = window.atob(base64Str.trim());
      const len = raw.length;
      const bytes = new Uint8Array(len);
      for (let i = 0; i < len; i++) {
        const keyChar = SECRET_KEY.charCodeAt(i % SECRET_KEY.length);
        bytes[i] = raw.charCodeAt(i) ^ keyChar;
      }
      const blob = new Blob([bytes], { type: 'image/jpeg' });
      return URL.createObjectURL(blob);
    } catch (err) {
      console.warn("Decryption failed", err);
      return null;
    }
  };

  // REQUIREMENT 2: Dynamically detect and accept as many images inside public/uploads folder as there are!
  const loadDynamicMemories = async () => {
    try {
      const res = await fetch('/api/memories');
      const data = await res.json();
      
      const loadedList = [];
      for (let i = 0; i < data.files.length; i++) {
        const file = data.files[i];
        
        if (file.ext === '.enc') {
          try {
            const encRes = await fetch(`/uploads/${file.filename}`);
            if (encRes.status === 200) {
              const encryptedBase64 = await encRes.text();
              const decryptedUrl = decryptData(encryptedBase64);
              if (decryptedUrl) {
                loadedList.push({
                  id: file.id,
                  title: `Memory ${file.name.replace(/\D/g, '') || (i + 1)}`,
                  url: decryptedUrl
                });
              }
            }
          } catch (e) {
            console.warn(e);
          }
        } else {
          loadedList.push({
            id: file.id,
            title: `Memory ${file.name.replace(/\D/g, '') || (i + 1)}`,
            url: `/uploads/${file.filename}`
          });
        }
      }
      setDynamicMemories(loadedList);
    } catch (e) {
      console.error("Error loading memories API:", e);
    }
  };

  // Fetch Page 5 secure left and right portraits dynamically (If encrypted .enc files are used)
  const fetchPage5Portraits = async () => {
    const fetchSecurePair = async (baseName, setUrl) => {
      try {
        const res = await fetch(`/uploads/${baseName}.enc`);
        if (res.status === 200) {
          const encryptedBase64 = await res.text();
          const decryptedUrl = decryptData(encryptedBase64);
          if (decryptedUrl) {
            setUrl(decryptedUrl);
            return;
          }
        }
      } catch (e) {
        // ignore
      }
    };

    fetchSecurePair('mama_baby_left', setUrl => setLeftPortraitUrl(setUrl));
    fetchSecurePair('mama_baby_right', setUrl => setRightPortraitUrl(setUrl));
  };

  // Fetch dynamic memories once Page 2 or Page 5 is loaded
  useEffect(() => {
    if (currentPage === 2) {
      loadDynamicMemories();
    }
    if (currentPage === 5) {
      fetchPage5Portraits();
    }
  }, [currentPage]);

  // REQUIREMENT 1: Automatically reset cake cutting state when navigating away or returning back!
  useEffect(() => {
    if (currentPage !== 4) {
      // Complete reset to initial state
      setIsCakeCut(false);
      setCakePhase('candle-lit');
      setSongActive(false);
      setShowCakeCutFinale(false);
      setIsKnifeEquipped(false);
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
    }
  }, [currentPage]);

  // REQUIREMENT 1 & 2: Safe BGM page lock control via single reactive useEffect on page level!
  useEffect(() => {
    const welcomePlayer = document.getElementById('welcome-player');
    const bgmPlayer = document.getElementById('bgm-player');
    
    if (!welcomePlayer || !bgmPlayer) return;

    // Sync volume and mute configurations
    welcomePlayer.volume = isMuted ? 0 : volume;
    bgmPlayer.volume = isMuted ? 0 : volume;

    // REQUIREMENT 2: welcome.mp3 only plays on Page 1
    if (currentPage === 1 && !isMuted) {
      welcomePlayer.play().catch(e => console.log("Welcome track playing wait", e));
    } else {
      welcomePlayer.pause();
    }

    // REQUIREMENT 1: bgm.mp3 only plays on Page 2
    if (currentPage === 2 && !isMuted) {
      bgmPlayer.play().catch(e => console.log("BGM playing wait", e));
    } else {
      bgmPlayer.pause();
    }

  }, [currentPage, isMuted, volume]);

  const handlePageChange = (pageNum) => {
    playSound('chime');
    setCurrentPage(pageNum);
  };

  // Slice Round Step Cake directly (no split halves, immediate grand pop-up!)
  const handleCakeSliceAction = () => {
    if (isCakeCut) return;
    
    setIsSlashing(true);
    playSound('slice');
    
    setTimeout(() => {
      setIsSlashing(false);
      setCakePhase('sliced');
      setIsCakeCut(true);
      setSongActive(true);
      setSongTimeLeft(20);

      // Trigger spectacular grand finale overlay popup card immediately!
      setShowCakeCutFinale(true);

      // Play Happy Birthday tune
      playHappyBirthdayMelody();

      // Start 20 seconds song countdown timer
      if (timerRef.current) clearInterval(timerRef.current);
      timerRef.current = setInterval(() => {
        setSongTimeLeft(prev => {
          if (prev <= 1) {
            clearInterval(timerRef.current);
            setSongActive(false);
            return 0;
          }
          // Launch continuous sparks every 2 seconds during tune play
          if (prev % 2 === 0) {
            playSound('fireworks');
          }
          return prev - 1;
        });
      }, 1000);
    }, 300); // laser slash visual flash latency
  };

  return (
    <div className="min-h-screen bg-[#030114] text-white overflow-hidden relative font-whimsical flex flex-col justify-between selection:bg-magicPurple selection:text-white pointer-events-auto">
      
      {/* REQUIREMENT 2: welcome.mp3 strictly restricted only for the welcome landing page! */}
      <audio id="welcome-player" src="/welcome.mp3" loop />

      {/* REQUIREMENT 1: bgm.mp3 strictly restricted only for the memories page! */}
      <audio id="bgm-player" src="/bgm.mp3" loop />

      {/* 
        3D R3F Background Canvas backdrop stays mounted to prevent WebGL Context Loss or memory unmount crashes!
        We simply dim/hide its container visibility smoothly via CSS opacity transition, ensuring 100% stability!
      */}
      <div className={`absolute inset-0 transition-opacity duration-1000 -z-10 ${currentPage === 4 ? 'opacity-0 pointer-events-none' : 'opacity-100'}`}>
        <SceneContainer />
      </div>

      {/* --- HUD CONTROLS --- */}
      <div className="fixed top-6 right-6 z-50 flex items-center gap-3">
        <button 
          onClick={() => { 
            setIsMuted(!isMuted); 
            playSound('pop'); 
          }}
          className="p-3 bg-black/60 hover:bg-black/80 rounded-full border border-white/10 text-white transition flex items-center justify-center shadow-2xl backdrop-blur-md cursor-pointer pointer-events-auto"
        >
          {isMuted ? <VolumeX className="w-5 h-5 text-magicPink" /> : <Volume2 className="w-5 h-5 text-dreamCyan" />}
        </button>
        <button 
          onClick={() => { setAdminOpen(true); playSound('pop'); }}
          className="p-3 bg-black/60 hover:bg-black/80 rounded-full border border-white/10 text-white transition flex items-center justify-center shadow-2xl backdrop-blur-md cursor-pointer pointer-events-auto hover:text-royalGold"
        >
          <ShieldAlert className="w-5 h-5" />
        </button>
      </div>

      {/* --- FIVE PAGE SECTORS --- */}
      <div className="flex-1 flex items-center justify-center p-4 md:p-6 w-full max-w-5xl mx-auto z-10 pointer-events-auto">
        <AnimatePresence mode="wait">
          
          {/* PAGE 1: WELCOME SCREEN (WITH RESTRICTED welcome.mp3 BGM!) */}
          {currentPage === 1 && (
            <motion.div 
              key="p1"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="text-center space-y-8 flex flex-col items-center w-full"
            >
              <div className="relative w-28 h-28 flex items-center justify-center animate-bounce" style={{ animationDuration: '4s' }}>
                <div className="absolute inset-0 bg-gradient-to-tr from-royalGold to-yellow-300 rounded-full filter blur-md opacity-40 animate-pulse"></div>
                <div className="w-20 h-20 bg-black/40 border border-royalGold/30 rounded-full flex items-center justify-center shadow-2xl relative z-10 text-4xl animate-spin-slow">
                  🏰
                </div>
              </div>

              <div className="space-y-4">
                <span className="text-[10px] uppercase tracking-[0.4em] text-dreamCyan font-cinematic font-bold text-glow-cyan">The Celestial Kingdom</span>
                <h1 className="text-4xl md:text-6xl font-black uppercase tracking-wide font-cinematic leading-none bg-clip-text text-transparent bg-gradient-to-r from-royalGold via-magicPink to-dreamCyan p-2">
                  WELCOME TO KANNAYA BIRTHDAY PARTY
                </h1>
              </div>

              <div className="flex gap-2 items-center bg-black/55 border border-white/5 px-4 py-2 rounded-2xl">
                <Music className="w-4 h-4 text-dreamCyan animate-pulse" />
                <span className="text-[10px] text-white/50 tracking-wider uppercase font-semibold">Special Welcome Theme Tune Playing</span>
              </div>

              <button 
                onClick={() => handlePageChange(2)}
                className="px-8 py-3.5 bg-gradient-to-r from-magicPurple to-dreamCyan text-white font-extrabold text-xs uppercase tracking-widest rounded-full shadow-[0_0_30px_rgba(140,79,242,0.4)] border border-white/20 transition transform hover:scale-105 active:scale-95 cursor-pointer flex items-center gap-2"
              >
                Let's Enter <ArrowRight className="w-4 h-4" />
              </button>
            </motion.div>
          )}

          {/* PAGE 2: DYNAMIC MEMORIES ALBUM WITH FULL-SCREEN MODALS (ULTRA 4K HIGH PRIORITY!) */}
          {currentPage === 2 && (
            <motion.div 
              key="p2"
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -50 }}
              className="w-full space-y-6"
            >
              <div className="text-center space-y-2">
                <div className="flex justify-center items-center gap-1.5 text-glow-cyan text-dreamCyan text-xs uppercase font-bold">
                  <ShieldCheck className="w-4 h-4" />
                  Dynamic Secure Album Loading
                </div>
                <h2 className="text-2xl md:text-4xl font-black uppercase font-cinematic text-white">Kannaya's Memories</h2>
                <p className="text-white/50 text-[10px] leading-relaxed max-w-lg mx-auto">
                  Displays **all** baby photos inside public/uploads folder in real-time! Tap any memory polaroid card to display the photo full-screen on the website.
                </p>
              </div>

              {/* Secure Polaroid grid with eager 4K loading speeds! */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-h-[45vh] overflow-y-auto pr-2 scrollbar-none">
                {dynamicMemories.length > 0 ? (
                  dynamicMemories.map((m) => (
                    <div 
                      key={m.id} 
                      onClick={() => { setSelectedMemoryUrl(m.url); playSound('sparkle'); }}
                      className="glass-panel rounded-2xl overflow-hidden p-3 border border-white/10 flex flex-col items-center justify-between text-center relative aspect-[3/4] hover:border-royalGold/30 transition duration-300 cursor-pointer group animate-float-slow"
                    >
                      <div className="w-full h-32 bg-black/40 rounded-xl overflow-hidden relative flex items-center justify-center border border-white/5">
                        <img 
                          src={m.url} 
                          alt={m.title} 
                          loading="eager" 
                          fetchpriority="high" 
                          style={{ imageRendering: '-webkit-optimize-contrast', imageRendering: 'crisp-edges' }}
                          className="w-full h-full object-cover" 
                        />
                        <div className="absolute inset-0 bg-black/40 group-hover:bg-black/10 transition flex items-center justify-center">
                          <Eye className="w-6 h-6 text-white/40 group-hover:text-white/80" />
                        </div>
                      </div>
                      <span className="text-[10px] font-extrabold mt-2 text-white block uppercase truncate w-full tracking-wider">{m.title}</span>
                    </div>
                  ))
                ) : (
                  // Elegant Fallback if no images found inside folder
                  [1, 2, 3, 4].map((item, idx) => (
                    <div key={idx} className="glass-panel rounded-2xl overflow-hidden p-3 border border-white/10 flex flex-col items-center justify-center text-center aspect-[3/4] opacity-50 animate-pulse">
                      <ImageIcon className="w-8 h-8 text-white/20 mb-2" />
                      <span className="text-[8px] text-white/40 tracking-wider uppercase">Place memory{idx+1}.jpg in uploads/</span>
                    </div>
                  ))
                )}
              </div>

              <div className="flex justify-center gap-4">
                <button 
                  onClick={() => handlePageChange(1)}
                  className="px-6 py-2.5 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" /> Welcome Page
                </button>
                <button 
                  onClick={() => handlePageChange(3)}
                  className="px-6 py-2.5 bg-magicPurple hover:bg-magicPurple/80 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer shadow-lg shadow-magicPurple/20"
                >
                  Next: Mama's Cake <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </motion.div>
          )}

          {/* PAGE 3: MAMA DELIVERING THE CAKE */}
          {currentPage === 3 && (
            <motion.div 
              key="p3"
              initial={{ opacity: 0, y: 50 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -50 }}
              className="text-center space-y-6 flex flex-col items-center w-full"
            >
              <div className="space-y-1">
                <span className="text-[10px] uppercase tracking-[0.3em] text-[#fa3c92] text-glow-pink font-cinematic font-bold">The Royal Entrance</span>
                <h2 className="text-2xl md:text-4xl font-black uppercase font-cinematic">MAMA'S CAKE ARRIVAL</h2>
              </div>

              <div className="relative w-full max-w-md h-64 bg-gradient-to-b from-[#0a0525] to-black border border-white/5 rounded-3xl p-6 overflow-hidden flex items-center justify-center shadow-2xl">
                <div className="absolute top-0 left-1/4 w-32 h-full bg-gradient-to-b from-royalGold/20 to-transparent transform -skew-x-12 blur-md"></div>
                <div className="absolute top-0 right-1/4 w-32 h-full bg-gradient-to-b from-dreamCyan/20 to-transparent transform skew-x-12 blur-md"></div>

                <div className="flex items-center gap-6 z-10">
                  <motion.div 
                    initial={{ x: -100, opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    transition={{ type: 'spring', stiffness: 60, delay: 0.2 }}
                    className="flex flex-col items-center gap-1.5"
                  >
                    <div className="w-16 h-16 rounded-full bg-gradient-to-tr from-magicPurple to-magicPink p-1 shadow-lg relative">
                      <div className="w-full h-full bg-[#0c051a] rounded-full flex items-center justify-center text-2xl">
                        🧑‍🍳
                      </div>
                      <div className="absolute -top-2 -right-1 text-base">👑</div>
                    </div>
                    <span className="text-[10px] font-extrabold tracking-widest text-magicPink uppercase">MAMA</span>
                  </motion.div>

                  <div className="flex gap-1.5 animate-pulse text-royalGold text-xs">✦ ✦ ✦</div>

                  <motion.div 
                    initial={{ x: 100, opacity: 0, scale: 0.8 }}
                    animate={{ x: 0, opacity: 1, scale: 1 }}
                    transition={{ type: 'spring', stiffness: 50, delay: 0.4 }}
                    className="relative flex flex-col items-center group cursor-pointer"
                  >
                    <div className="absolute inset-0 bg-[#fbc531] rounded-2xl filter blur-xl opacity-20 group-hover:opacity-40 transition"></div>
                    
                    <div className="w-36 bg-gradient-to-b from-royalGold via-yellow-200 to-yellow-600 p-[3px] rounded-2xl shadow-2xl relative z-10 border-b-4 border-yellow-800">
                      <div className="bg-[#0c051a] rounded-xl p-3 text-center flex flex-col items-center justify-center gap-1">
                        <span className="text-[8px] font-black text-glow-gold text-[#fbc531] tracking-wider uppercase leading-none block">HAPPY BIRTHDAY</span>
                        <span className="text-xs font-black text-white tracking-widest uppercase leading-none block mt-0.5">KANNAYA</span>
                        <div className="flex gap-1 mt-1 text-[8px] text-magicPink animate-pulse">✿ ✿ ✿</div>
                      </div>
                    </div>

                    <div className="absolute -top-3 left-1/2 -translate-x-1/2 flex flex-col items-center">
                      <div className="w-1 h-3.5 bg-dreamCyan rounded"></div>
                      <div className="w-2.5 h-3.5 bg-orange-500 rounded-full filter blur-[2px] -mt-4 animate-bounce"></div>
                    </div>
                  </motion.div>
                </div>

                <Sparkles count={20} scale={5} size={2.5} color="#ffd700" />
              </div>

              <p className="text-white/70 text-xs md:text-sm max-w-md font-light leading-relaxed">
                Watch carefully! Your loving Mama is entering the portal, delivering a massive, custom-decorated triple-layered cake reading <strong>"Happy Birthday Kannaya"</strong>. Let's slice it on the next page!
              </p>

              <div className="flex gap-4">
                <button 
                  onClick={() => handlePageChange(2)}
                  className="px-6 py-2.5 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" /> Memories Page
                </button>
                <button 
                  onClick={() => handlePageChange(4)}
                  className="px-6 py-2.5 bg-gradient-to-r from-royalGold to-orange-500 hover:from-orange-500 hover:to-royalGold text-black font-black rounded-xl text-xs uppercase tracking-wider transition flex items-center gap-1.5 cursor-pointer shadow-lg"
                >
                  Cake Slicing Scenario <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </motion.div>
          )}

          {/* PAGE 4: CAKE CUTTING SCENARIO (RE-ENGINEERED ROUND STEP CAKE CEREMONY!) */}
          {currentPage === 4 && (
            <motion.div 
              key="p4"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="text-center space-y-6 flex flex-col items-center w-full"
            >
              <div className="space-y-1">
                <span className="text-[10px] uppercase font-bold tracking-[0.3em] text-royalGold text-glow-gold">The Royal Ceremony</span>
                <h2 className="text-2xl md:text-4xl font-black uppercase font-cinematic">SLYCE THE CELEBRATION CAKE</h2>
              </div>

              {/* SINGLE ROUND STEP CAKE STRUCTURE */}
              <div className="relative p-8 bg-black/60 border border-white/10 rounded-[36px] w-full max-w-sm h-64 flex flex-col items-center justify-center shadow-2xl overflow-hidden">
                
                {/* Laser slash visual effect */}
                <AnimatePresence>
                  {isSlashing && (
                    <motion.div 
                      initial={{ scaleX: 0, opacity: 1 }}
                      animate={{ scaleX: 1, opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.3 }}
                      className="absolute left-0 right-0 h-1.5 bg-white shadow-[0_0_20px_#00f2fe] z-40 origin-center rotate-45"
                    />
                  )}
                </AnimatePresence>

                {/* Slicing guiding vertical neon wire */}
                {!isCakeCut && (
                  <div className="absolute inset-y-4 left-1/2 w-0.5 border-r-2 border-dashed border-dreamCyan/60 z-20 animate-pulse flex flex-col justify-between items-center py-2">
                    <span className="text-[8px] text-dreamCyan uppercase tracking-widest transform rotate-90 -translate-x-3.5 my-8">SLYCE DOWN</span>
                  </div>
                )}

                {/* SINGLE ROUND STEP CAKE WITH LIT CANDLE ON TOP */}
                <motion.div 
                  className="relative flex flex-col items-center justify-center animate-float-slow"
                >
                  {/* Round Step Cake layers (No Left Right half separation!) */}
                  <div className="flex flex-col items-center">
                    <div className="w-16 h-5 bg-pink-400 rounded-t-lg border-b border-pink-500/20"></div>
                    <div className="w-24 h-7 bg-pink-500 rounded-t-lg border-b border-pink-600/20"></div>
                    <div className="w-32 h-9 bg-pink-600 rounded-t-xl shadow-2xl relative flex items-center justify-center">
                      <span className="text-[10px] font-black text-white/90 tracking-widest uppercase">KANNAYA</span>
                    </div>
                  </div>

                  {/* Flickering candle on top layer */}
                  {!isCakeCut && (
                    <div className="absolute -top-7 left-1/2 -translate-x-1/2 flex flex-col items-center animate-pulse">
                      <div className="w-1.5 h-5 bg-dreamCyan rounded relative">
                        <div className="absolute -top-4 left-1/2 -translate-x-1/2 w-3.5 h-3.5 bg-gradient-to-t from-red-500 via-orange-400 to-yellow-300 rounded-full filter blur-[1px] animate-bounce"></div>
                      </div>
                    </div>
                  )}

                  {/* Sparkles on slice */}
                  {isCakeCut && (
                    <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                      <motion.span 
                        animate={{ y: [-10, -100], scale: [1, 2, 0], opacity: [1, 1, 0] }}
                        transition={{ repeat: Infinity, duration: 1.5 }}
                        className="text-red-500 text-3xl"
                      >
                        ❤️
                      </motion.span>
                    </div>
                  )}
                </motion.div>

                {/* Click target layout */}
                {!isCakeCut && isKnifeEquipped && (
                  <div 
                    onClick={handleCakeSliceAction}
                    className="absolute inset-0 bg-transparent cursor-crosshair z-30 flex items-center justify-center group"
                  >
                    <div className="p-3 bg-royalGold text-black font-black text-[10px] uppercase rounded-full shadow-2xl animate-pulse">
                      TAP CAKE TO SLYCE
                    </div>
                  </div>
                )}
              </div>

              {/* 20-seconds music countdown progress indicator */}
              {songActive && (
                <div className="w-full max-w-xs space-y-2 bg-black/40 p-4 border border-white/5 rounded-2xl">
                  <div className="flex justify-between items-center text-[10px] uppercase font-bold tracking-widest">
                    <span className="text-dreamCyan text-glow-cyan animate-pulse">🎵 Happy Birthday Song Live</span>
                    <span className="text-glow-gold text-royalGold font-black">{songTimeLeft}s remaining</span>
                  </div>
                  <div className="w-full bg-white/10 h-3 rounded-full overflow-hidden border border-white/5 relative">
                    <motion.div 
                      initial={{ width: '100%' }}
                      animate={{ width: `${(songTimeLeft / 20) * 100}%` }}
                      transition={{ duration: 1, ease: 'linear' }}
                      className="bg-gradient-to-r from-royalGold via-magicPink to-dreamCyan h-full"
                    />
                  </div>
                </div>
              )}

              {/* CTAs */}
              <div className="space-y-4">
                {!isCakeCut ? (
                  <div className="space-y-4">
                    <button 
                      onClick={() => { setIsKnifeEquipped(!isKnifeEquipped); playSound('pop'); }}
                      className={`px-8 py-3.5 rounded-full border font-bold text-xs uppercase tracking-widest transition ${isKnifeEquipped ? 'bg-royalGold text-black border-royalGold animate-pulse' : 'bg-white/5 text-white border-white/10 hover:bg-white/10'} cursor-pointer`}
                    >
                      {isKnifeEquipped ? '🗡️ Knife Equipped (Tap Cake to cut!)' : '🗡️ Equip Slicing Knife'}
                    </button>
                    <br />
                    <button 
                      onClick={handleCakeSliceAction}
                      className="px-6 py-2.5 bg-gradient-to-r from-royalGold to-orange-500 text-black font-extrabold rounded-xl text-xs uppercase tracking-wider transition hover:scale-105 active:scale-95 cursor-pointer shadow-lg"
                    >
                      Slyce Round Step Cake Directly
                    </button>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <div className="text-glow-purple text-magicPurple text-lg font-black uppercase font-cinematic animate-bounce">
                      🎂 CELEBRATION SLICED! 🎂
                    </div>
                    <span className="text-[10px] text-white/40 block">The Happy Birthday melody is playing flawlessly.</span>
                  </div>
                )}
              </div>

              <div className="flex gap-4 pt-4">
                <button 
                  onClick={() => handlePageChange(3)}
                  className="px-6 py-2 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" /> Cloud Cake
                </button>
                <button 
                  onClick={() => handlePageChange(5)}
                  className="px-6 py-2 bg-magicPurple hover:bg-magicPurple/80 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer"
                >
                  Next Page: Wishing Letter <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </motion.div>
          )}

          {/* PAGE 5: REMODELED LETTER & DUAL PORTRAITS GALLERY (ULTRA 4K SHARP IMAGES!) */}
          {currentPage === 5 && (
            <motion.div 
              key="p5"
              initial={{ opacity: 0, x: -50 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 50 }}
              className="w-full space-y-6 max-h-[75vh] overflow-y-auto pr-2 relative"
            >
              <div className="text-center space-y-1">
                <span className="text-[10px] uppercase font-bold tracking-widest text-[#fa3c92] text-glow-pink">Love letter</span>
                <h2 className="text-2xl md:text-4xl font-black uppercase font-cinematic">Mama's Sending Letter</h2>
              </div>

              {/* REQUIREMENT 3: 3-COLUMN REMODELED SYMMETRICAL SPREAD (MAJESTIC w-56 h-72 4K HIGH CONTRAST FRAMES!) */}
              <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center justify-center pt-4">
                
                {/* Left Portrait: ME & KANNAYA */}
                <div className="md:col-span-3 flex flex-col items-center justify-center text-center">
                  <div className="relative w-56 h-72 group">
                    <div className="absolute inset-0 bg-gradient-to-tr from-royalGold to-magicPink rounded-[28px] filter blur-md opacity-35"></div>
                    <div className="absolute inset-0 bg-gradient-to-b from-royalGold via-yellow-100 to-yellow-600 p-[4px] rounded-[28px] shadow-2xl overflow-hidden flex flex-col justify-center items-center">
                      <div className="absolute inset-[4px] bg-[#0c051a] rounded-[24px] overflow-hidden flex flex-col justify-center items-center">
                        <img 
                          src={leftPortraitUrl || "/uploads/mama_baby_left.jpg"} 
                          loading="eager"
                          fetchpriority="high"
                          style={{ imageRendering: '-webkit-optimize-contrast', imageRendering: 'crisp-edges' }}
                          onError={(e) => {
                            if (e.target.src.endsWith('.jpg')) {
                              e.target.src = "/uploads/mama_baby_left.jpeg";
                            } else if (e.target.src.endsWith('.jpeg')) {
                              e.target.src = "/uploads/mama_baby_left.png";
                            } else {
                              e.target.style.display = 'none';
                              e.target.nextSibling.style.display = 'flex';
                            }
                          }}
                          alt="Me & Kannaya" 
                          className="w-full h-full object-cover" 
                        />
                        <div className="hidden absolute inset-0 bg-[#0c051a] flex-col items-center justify-center text-center p-4 text-white/30 text-xs">
                          <ImageIcon className="w-10 h-10 mx-auto mb-2 opacity-50" />
                          <span>uploads/mama_baby_left.jpg</span>
                        </div>
                      </div>
                    </div>
                  </div>
                  <span className="text-xs font-black uppercase tracking-widest text-royalGold text-glow-gold mt-3 block">ME & KANNAYA</span>
                </div>

                {/* Middle Panel: THE WISHING LETTER */}
                <div className="md:col-span-6 flex flex-col items-center justify-center">
                  <div className="glass-panel rounded-3xl p-6 border border-royalGold/20 bg-gradient-to-b from-[#1b1030] to-black relative shadow-2xl space-y-4 w-full">
                    <div className="flex items-center gap-2 border-b border-royalGold/20 pb-3">
                      <span className="text-2xl">💌</span>
                      <span className="text-xs font-extrabold uppercase text-royalGold text-glow-gold tracking-widest font-cinematic">
                        WISHING LETTER FROM HIS MAMA
                      </span>
                    </div>
                    
                    <p className="text-white/95 text-xs md:text-sm leading-relaxed italic font-light font-cinematic">
                      "Happy 1st Birthday my darling Kannaya champ! From the very second your space capsule landed, you brought infinite stardust, smiles, and laughter into our home. May your life be as bright as a shooting star, packed with perfect health, wisdom, and cosmic joy. Remember, your Mama is always ready to launch video games, build blocks, and run spacecraft races with you! Go conquer the cosmos, little commander!"
                    </p>
                    
                    <div className="text-right text-xs font-black uppercase text-royalGold/60 border-t border-white/5 pt-3">
                      — With Galactic Love, Your Mama 👑
                    </div>
                  </div>
                </div>

                {/* Right Portrait: KANNAYA */}
                <div className="md:col-span-3 flex flex-col items-center justify-center text-center">
                  <div className="relative w-56 h-72 group">
                    <div className="absolute inset-0 bg-gradient-to-tr from-royalGold to-magicPink rounded-[28px] filter blur-md opacity-35"></div>
                    <div className="absolute inset-0 bg-gradient-to-b from-royalGold via-yellow-100 to-yellow-600 p-[4px] rounded-[28px] shadow-2xl overflow-hidden flex flex-col justify-center items-center">
                      <div className="absolute inset-[4px] bg-[#0c051a] rounded-[24px] overflow-hidden flex flex-col justify-center items-center">
                        <img 
                          src={rightPortraitUrl || "/uploads/mama_baby_right.jpg"} 
                          loading="eager"
                          fetchpriority="high"
                          style={{ imageRendering: '-webkit-optimize-contrast', imageRendering: 'crisp-edges' }}
                          onError={(e) => {
                            if (e.target.src.endsWith('.jpg')) {
                              e.target.src = "/uploads/mama_baby_right.jpeg";
                            } else if (e.target.src.endsWith('.jpeg')) {
                              e.target.src = "/uploads/mama_baby_right.png";
                            } else {
                              e.target.style.display = 'none';
                              e.target.nextSibling.style.display = 'flex';
                            }
                          }}
                          alt="Kannaya" 
                          className="w-full h-full object-cover" 
                        />
                        <div className="hidden absolute inset-0 bg-[#0c051a] flex-col items-center justify-center text-center p-4 text-white/30 text-xs">
                          <ImageIcon className="w-10 h-10 mx-auto mb-2 opacity-50" />
                          <span>uploads/mama_baby_right.jpg</span>
                        </div>
                      </div>
                    </div>
                  </div>
                  <span className="text-xs font-black uppercase tracking-widest text-royalGold text-glow-gold mt-3 block">KANNAYA</span>
                </div>

              </div>

              <div className="text-center pt-4">
                <button 
                  onClick={() => handlePageChange(4)}
                  className="px-6 py-2 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl text-xs font-bold transition flex mx-auto gap-1.5 cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" /> Slicing Scenario Page
                </button>
              </div>
            </motion.div>
          )}

        </AnimatePresence>
      </div>

      {/* --- FOOTER SECTOR DOT CONTROLS --- */}
      <div className="w-full py-6 flex flex-col items-center justify-center gap-3 bg-black/40 border-t border-white/5 pointer-events-auto">
        <div className="flex gap-2.5">
          {[1, 2, 3, 4, 5].map(pageNum => (
            <button
              key={pageNum}
              onClick={() => handlePageChange(pageNum)}
              className={`w-3.5 h-3.5 rounded-full transition duration-300 border ${currentPage === pageNum ? 'bg-royalGold border-royalGold scale-125 shadow-[0_0_10px_rgba(253,197,49,0.5)]' : 'bg-white/15 border-white/20 hover:bg-white/40'} cursor-pointer`}
              title={`Page ${pageNum}`}
            />
          ))}
        </div>
        <span className="text-[9px] text-white/30 uppercase tracking-[0.3em] font-cinematic font-bold">
          Step {currentPage} of 5 • {childName}'s Birthday Journey
        </span>
      </div>

      {/* --- SPECTACULAR GRAND FINALE OVERLAY POPUP CARD --- */}
      <AnimatePresence>
        {showCakeCutFinale && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[99999] bg-[#030114]/95 flex items-center justify-center p-6 pointer-events-auto overflow-hidden"
          >
            {/* Symmetrical Falling Ribbons & Confetti elements */}
            <div className="absolute inset-0 pointer-events-none flex justify-around">
              {Array.from({ length: 12 }).map((_, i) => (
                <motion.div
                  key={i}
                  initial={{ y: -100, rotate: 0 }}
                  animate={{ y: window.innerHeight + 100, rotate: 360 }}
                  transition={{ repeat: Infinity, duration: 4 + Math.random() * 3, delay: i * 0.4, ease: 'linear' }}
                  className="w-1.5 h-12 rounded-full"
                  style={{ 
                    backgroundColor: ['#ffd700', '#fa3c92', '#00f2fe', '#39ff14'][i % 4],
                    opacity: 0.65 
                  }}
                />
              ))}
            </div>

            {/* Giant Central Holographic Celebration Card */}
            <motion.div 
              initial={{ scale: 0.8, y: 50 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.8, y: 50 }}
              className="bg-[#0c051a] border-2 border-royalGold/40 max-w-lg w-full p-8 md:p-10 rounded-[36px] text-center shadow-[0_0_60px_rgba(253,197,49,0.35)] relative flex flex-col items-center"
            >
              <div className="w-16 h-16 bg-gradient-to-tr from-royalGold to-yellow-300 rounded-full flex items-center justify-center shadow-2xl border-2 border-white/20 -mt-16 mb-4 animate-bounce">
                <span className="text-3xl">👑</span>
              </div>

              <span className="text-royalGold text-glow-gold text-[10px] uppercase tracking-[0.4em] font-bold block mb-1">Mission Completed</span>
              <h1 className="text-3xl md:text-4xl font-black text-[#fbc531] uppercase mb-6 tracking-wide font-cinematic leading-none">
                HAPPY BIRTHDAY {childName}!
              </h1>

              {/* Kannaya Photo Pop-up inside Celebration Card */}
              <div className="relative w-44 h-56 rounded-2xl overflow-hidden border-2 border-royalGold shadow-xl mb-6">
                <img 
                  src={dynamicMemories[0]?.url || '/uploads/memory1.jpg'} 
                  alt="Kannaya Pop-up" 
                  onError={(e) => {
                    e.target.style.display = 'none';
                    e.target.nextSibling.style.display = 'flex';
                  }}
                  className="w-full h-full object-cover" 
                />
                <div className="hidden absolute inset-0 bg-gradient-to-tr from-pink-500 to-rose-500 items-center justify-center p-4">
                  <ImageIcon className="w-10 h-10 text-white/50" />
                </div>
              </div>

              <p className="text-white/80 text-xs md:text-sm leading-relaxed mb-6 font-light max-w-sm">
                One complete revolution around the sun successfully deployed! The step cake is sliced, your blessings are released in the stars, and a lifetime of galactic love, laughter, and health awaits you, little Captain!
              </p>

              <button 
                onClick={() => { setShowCakeCutFinale(false); playSound('pop'); }}
                className="px-8 py-3 bg-gradient-to-r from-royalGold to-orange-500 hover:from-orange-500 hover:to-royalGold text-black font-black text-xs uppercase tracking-widest rounded-full transition shadow-lg shadow-yellow-500/15 cursor-pointer"
              >
                RETURN TO CELEBRATION 🌌
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* --- FULL-SCREEN IMAGE VIEW MODAL --- */}
      <AnimatePresence>
        {selectedMemoryUrl && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedMemoryUrl(null)}
            className="fixed inset-0 z-[99999] bg-black/95 backdrop-blur-xl flex flex-col items-center justify-center p-4 cursor-zoom-out pointer-events-auto"
          >
            <motion.div 
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.9 }}
              className="relative max-w-3xl w-full h-[70vh] rounded-[36px] overflow-hidden border-4 border-royalGold shadow-[0_0_50px_rgba(253,197,49,0.4)]"
            >
              <img src={selectedMemoryUrl} alt="Expanded baby memory" className="w-full h-full object-contain bg-[#030114]" />
            </motion.div>
            <span className="text-white/50 text-xs mt-4 uppercase tracking-widest">Click anywhere on screen to exit display mode</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* --- CORE ADMIN CONFIG DASHBOARD --- */}
      <AdminDashboard 
        isOpen={adminOpen}
        onClose={() => setAdminOpen(false)}
      />

    </div>
  );
};
