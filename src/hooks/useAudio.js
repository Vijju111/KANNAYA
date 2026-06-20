import { useEffect, useRef } from 'react';
import { useKingdom } from '../lib/store';

export const useAudio = () => {
  const { isMuted, volume } = useKingdom();
  const synthRef = useRef(null);

  // Initialize browser-native Web Audio Context for synthesized chimes & effects
  useEffect(() => {
    if (typeof window !== 'undefined') {
      try {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) {
          synthRef.current = new AudioCtx();
        }
      } catch (e) {
        console.warn("Audio Context init warning", e);
      }
    }
  }, []);

  const playSynthBeep = (freq, duration = 0.3, type = 'sine') => {
    if (!synthRef.current || isMuted) return;
    try {
      const ctx = synthRef.current;
      if (ctx.state === 'suspended') ctx.resume();
      
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      
      osc.type = type;
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      
      gain.gain.setValueAtTime(0.12 * volume, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
      
      osc.connect(gain);
      gain.connect(ctx.destination);
      
      osc.start();
      osc.stop(ctx.currentTime + duration);
    } catch (e) {
      // ignore
    }
  };

  const playSound = (soundType) => {
    if (isMuted) return;

    switch (soundType) {
      case 'pop':
        playSynthBeep(450, 0.15, 'triangle');
        setTimeout(() => playSynthBeep(280, 0.1, 'triangle'), 50);
        break;
      case 'open':
        playSynthBeep(200, 0.3, 'sawtooth');
        setTimeout(() => playSynthBeep(400, 0.4, 'sine'), 100);
        break;
      case 'fireworks':
        playSynthBeep(100, 0.8, 'sawtooth');
        setTimeout(() => playSynthBeep(200, 0.5, 'triangle'), 150);
        setTimeout(() => playSynthBeep(440, 0.6, 'sine'), 250);
        break;
      case 'confetti':
        for (let i = 0; i < 10; i++) {
          setTimeout(() => {
            playSynthBeep(600 + Math.random() * 800, 0.12, 'sine');
          }, i * 35);
        }
        break;
      case 'sparkle':
        playSynthBeep(900, 0.15, 'sine');
        setTimeout(() => playSynthBeep(1400, 0.2, 'sine'), 80);
        setTimeout(() => playSynthBeep(1800, 0.25, 'sine'), 160);
        break;
      case 'chime':
        playSynthBeep(523.25, 0.3, 'sine');
        setTimeout(() => playSynthBeep(659.25, 0.3, 'sine'), 100);
        setTimeout(() => playSynthBeep(783.99, 0.4, 'sine'), 200);
        break;
      case 'slice':
        playSynthBeep(150, 0.1, 'sawtooth');
        setTimeout(() => playSynthBeep(100, 0.2, 'sawtooth'), 50);
        break;
    }
  };

  // Harmonized Happy Birthday melody playing dynamically
  const playHappyBirthdayMelody = () => {
    if (!synthRef.current || isMuted) return;
    
    // Notes for Happy Birthday in C major
    const notes = [
      { f: 261.63, d: 0.3 }, { f: 261.63, d: 0.1 }, { f: 293.66, d: 0.4 }, { f: 261.63, d: 0.4 }, { f: 349.23, d: 0.4 }, { f: 329.63, d: 0.8 },
      { f: 261.63, d: 0.3 }, { f: 261.63, d: 0.1 }, { f: 293.66, d: 0.4 }, { f: 261.63, d: 0.4 }, { f: 392.00, d: 0.4 }, { f: 349.23, d: 0.8 },
      { f: 261.63, d: 0.3 }, { f: 261.63, d: 0.1 }, { f: 523.25, d: 0.4 }, { f: 440.00, d: 0.4 }, { f: 349.23, d: 0.4 }, { f: 329.63, d: 0.4 }, { f: 293.66, d: 0.4 },
      { f: 466.16, d: 0.3 }, { f: 466.16, d: 0.1 }, { f: 440.00, d: 0.4 }, { f: 349.23, d: 0.4 }, { f: 392.00, d: 0.4 }, { f: 349.23, d: 0.8 }
    ];

    let cumulativeTime = 0;
    notes.forEach((note) => {
      setTimeout(() => {
        if (isMuted) return;
        playSynthBeep(note.f, note.d, 'triangle');
        if (Math.random() > 0.4) {
          playSynthBeep(note.f * 2, note.d * 0.8, 'sine');
        }
      }, cumulativeTime * 1000);
      cumulativeTime += note.d + 0.08;
    });
  };

  return {
    playSound,
    playHappyBirthdayMelody
  };
};
