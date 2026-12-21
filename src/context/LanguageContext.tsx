'use client';

import React, { createContext, useContext, useSyncExternalStore } from 'react';

export type Lang = 'en' | 'bn';

const STORAGE_KEY = 'krishihaat_lang';
const listeners = new Set<() => void>();

function subscribe(callback: () => void) {
  listeners.add(callback);
  return () => listeners.delete(callback);
}

function getSnapshot(): Lang {
  const saved = localStorage.getItem(STORAGE_KEY);
  return saved === 'bn' ? 'bn' : 'en';
}

function getServerSnapshot(): Lang {
  return 'en';
}

const dictionary = {
  en: {
    brand: 'KrishiHaat',
    home: 'Home',
    batches: 'Harvest Batches',
    aiAssistant: 'AI Assistant',
    about: 'About',
    login: 'Login',
    register: 'Register',
    dashboard: 'Dashboard',
    logout: 'Logout',
    browseHarvests: 'Browse Harvests',
    sellHarvest: 'Sell Your Harvest',
    heroTitle: "Pre-order This Season's Harvest, Straight From the Farmer",
    heroSubtitle:
      'Skip middlemen. Reserve fresh mangoes, lychees, aromatic rice, honey, and river fish directly from verified Bangladeshi farmer cooperatives before harvest day.',
    openBatchesTitle: 'Open Harvest Batches',
    howItWorksTitle: 'How KrishiHaat Works',
    viewDetails: 'View Details',
    soldOut: 'Sold Out',
    perKg: '/ kg',
    available: 'available',
    harvestOn: 'Harvest',
  },
  bn: {
    brand: 'কৃষিহাট',
    home: 'হোম',
    batches: 'ফসলের ব্যাচ',
    aiAssistant: 'এআই সহকারী',
    about: 'সম্পর্কে',
    login: 'লগইন',
    register: 'নিবন্ধন',
    dashboard: 'ড্যাশবোর্ড',
    logout: 'লগআউট',
    browseHarvests: 'ফসল দেখুন',
    sellHarvest: 'আপনার ফসল বিক্রি করুন',
    heroTitle: 'সরাসরি কৃষকের কাছ থেকে এই মৌসুমের ফসল প্রি-অর্ডার করুন',
    heroSubtitle:
      'মধ্যস্বত্বভোগী ছাড়াই যাচাইকৃত কৃষক সমবায়ের কাছ থেকে তাজা আম, লিচু, চিনিগুঁড়া চাল, মধু ও নদীর মাছ সংগ্রহের আগেই বুক করুন।',
    openBatchesTitle: 'চলমান ফসলের ব্যাচ',
    howItWorksTitle: 'কৃষিহাট যেভাবে কাজ করে',
    viewDetails: 'বিস্তারিত দেখুন',
    soldOut: 'বিক্রি শেষ',
    perKg: '/ কেজি',
    available: 'বাকি আছে',
    harvestOn: 'সংগ্রহ',
  },
};

interface LanguageContextValue {
  lang: Lang;
  toggleLang: () => void;
  t: (typeof dictionary)['en'];
}

const LanguageContext = createContext<LanguageContextValue | undefined>(undefined);

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const lang = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  const toggleLang = () => {
    const next: Lang = lang === 'en' ? 'bn' : 'en';
    localStorage.setItem(STORAGE_KEY, next);
    listeners.forEach((cb) => cb());
  };

  return (
    <LanguageContext.Provider value={{ lang, toggleLang, t: dictionary[lang] }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error('useLanguage must be used inside LanguageProvider');
  return ctx;
}