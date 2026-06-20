'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';

const KingdomContext = createContext(undefined);

const DEFAULT_MILESTONES = [
  // These will check public/uploads/memory1.jpg to memory4.jpeg automatically!
  { id: 'm1', month: 1, title: 'First Month Orbit', description: 'Our sweet little miracle opened his bright eyes to the world! Every day became a universe of discoveries.', photoUrl: '/uploads/memory1.jpg', fallbackGradient: 'from-pink-500 to-rose-500' },
  { id: 'm2', month: 2, title: 'Second Month Smiles', description: 'Kannaya gave us his very first responsive smiles! Gurgling with pure stardust joy.', photoUrl: '/uploads/memory2.jpg', fallbackGradient: 'from-purple-500 to-indigo-500' },
  { id: 'm3', month: 3, title: 'Third Month Gazer', description: 'Began watching floating balloons, holding his head up, and listening to space lullabies.', photoUrl: '/uploads/memory3.jpg', fallbackGradient: 'from-blue-500 to-teal-500' },
  { id: 'm4', month: 4, title: 'Fourth Month Laughter', description: 'Mastered rolling over! First real baby giggles that melted everyone\'s hearts completely.', photoUrl: '/uploads/memory4.jpg', fallbackGradient: 'from-yellow-500 to-orange-500' },
];

const DEFAULT_WISHES = [
  { id: 'w1', author: 'Aunt Priya', message: 'Wishing you a magical 1st birthday, Kannaya! May your life be as bright as the stars.', color: '#00f2fe', createdAt: new Date().toISOString(), approved: true },
  { id: 'w2', author: 'Uncle Vivek', message: 'Welcome to your first orbit around the sun, little champion! Keep climbing high!', color: '#fa3c92', createdAt: new Date().toISOString(), approved: true },
  { id: 'w3', author: 'Cousin Aarav', message: 'Happy birthday buddy! Can\'t wait to play video games and build blocks with you.', color: '#fbc531', createdAt: new Date().toISOString(), approved: true },
];

export const KingdomProvider = ({ children }) => {
  const [childName, setChildName] = useState('KANNAYA');
  const [birthdayDate, setBirthdayDate] = useState('2026-07-18T00:00:00.000Z');
  const [activeSection, setActiveSection] = useState(0);
  const [quality, setQuality] = useState('desktop');
  const [isMuted, setIsMuted] = useState(false);
  const [volume, setVolume] = useState(0.5);
  
  // Slicing cake states
  const [isCandleBlown, setIsCandleBlown] = useState(false);
  const [isCakeCut, setIsCakeCut] = useState(false);
  const [isKnifeEquipped, setIsKnifeEquipped] = useState(false);

  const [milestones, setMilestones] = useState(DEFAULT_MILESTONES);
  const [wishes, setWishes] = useState(DEFAULT_WISHES);

  useEffect(() => {
    const storedWishes = localStorage.getItem('kannaya_kingdom_wishes');
    if (storedWishes) {
      try { setWishes(JSON.parse(storedWishes)); } catch (e) { console.error(e); }
    }
    const storedMilestones = localStorage.getItem('kannaya_kingdom_milestones');
    if (storedMilestones) {
      try { setMilestones(JSON.parse(storedMilestones)); } catch (e) { console.error(e); }
    }
    const storedName = localStorage.getItem('kannaya_kingdom_child_name');
    if (storedName) setChildName(storedName);
  }, []);

  const addWish = (newWish) => {
    const wish = {
      ...newWish,
      id: 'w_' + Math.random().toString(36).substr(2, 9),
      createdAt: new Date().toISOString(),
      approved: true
    };
    const updated = [wish, ...wishes]; // Put new wishes first
    setWishes(updated);
    localStorage.setItem('kannaya_kingdom_wishes', JSON.stringify(updated));
    return wish;
  };

  const uploadBabyMedia = (milestoneId, dataUrl) => {
    const updated = milestones.map(m => {
      if (m.id === milestoneId) {
        return { ...m, photoUrl: dataUrl };
      }
      return m;
    });
    setMilestones(updated);
    localStorage.setItem('kannaya_kingdom_milestones', JSON.stringify(updated));
  };

  const updateMilestones = (updated) => {
    setMilestones(updated);
    localStorage.setItem('kannaya_kingdom_milestones', JSON.stringify(updated));
  };

  const approveWish = (id) => {
    const updated = wishes.map(w => w.id === id ? { ...w, approved: true } : w);
    setWishes(updated);
    localStorage.setItem('kannaya_kingdom_wishes', JSON.stringify(updated));
  };

  const deleteWish = (id) => {
    const updated = wishes.filter(w => w.id !== id);
    setWishes(updated);
    localStorage.setItem('kannaya_kingdom_wishes', JSON.stringify(updated));
  };

  return (
    <KingdomContext.Provider value={{
      childName,
      birthdayDate,
      activeSection,
      quality,
      isMuted,
      volume,
      isCandleBlown,
      isCakeCut,
      isKnifeEquipped,
      milestones,
      wishes,
      setChildName: (name) => {
        setChildName(name);
        localStorage.setItem('kannaya_kingdom_child_name', name);
      },
      setBirthdayDate,
      setActiveSection,
      setQuality,
      setIsMuted,
      setVolume,
      setIsCandleBlown,
      setIsCakeCut,
      setIsKnifeEquipped,
      addWish,
      uploadBabyMedia,
      updateMilestones,
      approveWish,
      deleteWish
    }}>
      {children}
    </KingdomContext.Provider>
  );
};

export const useKingdom = () => {
  const context = useContext(KingdomContext);
  if (!context) throw new Error('useKingdom must be used within KingdomProvider');
  return context;
};
