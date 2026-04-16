import React from 'react';
import { motion } from 'motion/react';
import { Search, Plus, Menu, Sparkles, MapPin, Globe } from 'lucide-react';
import { useStore } from '../store/useStore';
import { LocationFilter } from './LocationFilter';

export function Header() {
  const { user, toggleMenu, searchQuery, setSearchQuery, setActiveTab, language, setLanguage, t, unclaimedMining } = useStore();

  return (
    <div className="sticky top-0 z-50 bg-brand-navy border-b border-white/5">
      <div className="px-6 py-4 flex items-center justify-between gap-4">
        {/* Logo */}
        <button 
          onClick={() => setActiveTab('feed')}
          className="flex items-center gap-2 hover:scale-105 transition-transform"
        >
          <img 
            src={useStore.getState().logoUrl} 
            alt="Ejar Logo" 
            className="h-10 w-auto object-contain"
          />
        </button>

        {/* User Info */}
        <div className="flex items-center gap-3">
          <button 
            onClick={() => setActiveTab('profile')}
            className="relative hover:scale-105 transition-transform"
          >
            <img 
              src={user?.avatar} 
              className="w-10 h-10 rounded-full border-2 border-brand-gold object-cover" 
              alt="User"
            />
            <div className="absolute -bottom-1 -end-1 w-4 h-4 bg-brand-gold rounded-full border-2 border-brand-navy flex items-center justify-center">
              <Sparkles className="w-2 h-2 text-brand-navy" />
            </div>
          </button>
          
          {/* Location Filter */}
          <LocationFilter />

          {/* Search Bar */}
          <div className="relative flex-1 max-w-[150px]">
            <input 
              type="text" 
              placeholder={t('search')}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full h-10 bg-white/5 border border-white/10 rounded-xl px-4 ps-10 text-xs font-bold focus:border-brand-gold/50 transition-all outline-none"
            />
            <Search className="absolute start-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/20" />
          </div>

          {/* Balance */}
          <button 
            onClick={() => setActiveTab('profile')}
            className="flex items-center gap-2 bg-brand-gold/10 border border-brand-gold/20 px-3 py-1.5 rounded-xl hover:bg-brand-gold/20 transition-all"
          >
            <div className="w-6 h-6 gold-gradient rounded-full flex items-center justify-center text-brand-navy">
              <Plus className="w-4 h-4" />
            </div>
            <span className="text-sm font-black text-brand-gold">{((user?.balance || 0) + unclaimedMining).toFixed(4)}</span>
            <div className="w-5 h-5 gold-gradient rounded-full flex items-center justify-center overflow-hidden border border-brand-gold/20">
              <img src={useStore.getState().coinLogoUrl} className="w-full h-full object-cover" alt="Qirsh" />
            </div>
          </button>

          {/* Taqiya Trigger */}
          <button 
            onClick={() => useStore.getState().setTaqiyaCall(true)}
            className="w-10 h-10 gold-gradient rounded-xl flex items-center justify-center text-brand-navy hover:scale-110 transition-transform"
          >
            <Sparkles className="w-6 h-6" />
          </button>

          {/* Add Property Trigger */}
          <button 
            onClick={() => useStore.getState().setAddProperty(true)}
            className="w-10 h-10 bg-white/5 rounded-xl flex items-center justify-center text-brand-gold hover:bg-white/10 transition-all border border-white/5"
          >
            <Plus className="w-6 h-6" />
          </button>

          {/* Language Switcher */}
          <div className="relative group">
            <button className="w-10 h-10 bg-white/5 rounded-xl flex items-center justify-center text-white hover:bg-white/10 transition-all border border-white/5">
              <Globe className="w-5 h-5" />
            </button>
            <div className="absolute top-full mt-2 end-0 bg-brand-navy border border-white/10 rounded-xl shadow-xl overflow-hidden hidden group-hover:block z-50">
              <button onClick={() => setLanguage('ar')} className={`block w-full text-start px-4 py-2 text-sm hover:bg-white/5 ${language === 'ar' ? 'text-brand-gold' : 'text-white'}`}>العربية</button>
              <button onClick={() => setLanguage('en')} className={`block w-full text-start px-4 py-2 text-sm hover:bg-white/5 ${language === 'en' ? 'text-brand-gold' : 'text-white'}`}>English</button>
              <button onClick={() => setLanguage('bn')} className={`block w-full text-start px-4 py-2 text-sm hover:bg-white/5 ${language === 'bn' ? 'text-brand-gold' : 'text-white'}`}>বাংলা</button>
            </div>
          </div>

          {/* Menu Toggle */}
          <button 
            onClick={toggleMenu}
            className="w-10 h-10 bg-white/5 rounded-xl flex items-center justify-center text-white hover:bg-white/10 transition-all border border-white/5"
          >
            <Menu className="w-6 h-6" />
          </button>
        </div>
      </div>

      {/* News Ticker */}
      <div className="bg-brand-gold/5 border-y border-brand-gold/10 py-2 overflow-hidden whitespace-nowrap">
        <motion.div 
          animate={{ x: [0, -500] }}
          transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
          className="flex items-center gap-12 text-[10px] font-black text-brand-gold uppercase tracking-widest"
        >
          {[...Array(10)].map((_, i) => (
            <div key={i} className="flex items-center gap-2">
              <Sparkles className="w-3 h-3" />
              {t('slogan')}
            </div>
          ))}
        </motion.div>
      </div>
    </div>
  );
}
