import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Search, Plus, Menu, Sparkles, MapPin, Globe, ShieldAlert, X, ChevronDown } from 'lucide-react';
import { useStore } from '../store/useStore';
import { LocationFilter } from './LocationFilter';

export function Header() {
  const { user, toggleMenu, searchQuery, setSearchQuery, setActiveTab, activeTab, language, setLanguage, t, unclaimedMining, theme } = useStore();
  const [isSearchOpen, setIsSearchOpen] = useState(false);

  return (
    <div className={`sticky top-0 z-50 transition-colors duration-300 ${theme === 'dark' ? 'bg-brand-navy border-b border-white/5' : 'bg-white border-b border-slate-200'}`}>
      <div className="px-4 py-3 flex items-center justify-between gap-3">
        {/* Left Side: Logo & Menu */}
        <div className="flex items-center gap-3">
          <button 
            onClick={toggleMenu}
            className={`p-2 rounded-xl transition-all ${theme === 'dark' ? 'bg-white/5 text-white hover:bg-white/10' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
          >
            <Menu className="w-6 h-6" />
          </button>
          
          <button 
            onClick={() => {
              setActiveTab('feed');
              setSearchQuery('');
              useStore.setState({ 
                selectedProperty: null, 
                isAddPropertyOpen: false, 
                isTaqiyaCallOpen: false,
                isStoryOpen: false 
              });
            }}
            className="flex items-center gap-2 hover:scale-105 transition-transform"
          >
            <img 
              src={useStore.getState().logoUrl} 
              alt="Logo" 
              className="h-8 md:h-10 w-auto object-contain"
            />
          </button>
        </div>

        {/* Center/Right Actions */}
        <div className="flex items-center gap-2">
          {/* Admin Room Trigger - HIGHLIGHTED */}
          {user?.isAdmin && (
            <button 
              onClick={() => setActiveTab('admin')}
              className={`flex items-center gap-2 px-3 py-2 rounded-xl transition-all shadow-lg ${activeTab === 'admin' ? 'gold-gradient text-brand-navy' : 'bg-brand-gold/10 text-brand-gold border border-brand-gold/20'}`}
            >
              <ShieldAlert className="w-5 h-5 animate-pulse" />
              <span className="text-[10px] font-black uppercase hidden md:inline tracking-widest">غرفة العمليات</span>
            </button>
          )}

          {/* Search Toggle */}
          <div className="relative">
            <button 
              onClick={() => setIsSearchOpen(!isSearchOpen)}
              className={`p-2 rounded-xl transition-all ${isSearchOpen ? 'bg-brand-gold text-brand-navy' : (theme === 'dark' ? 'bg-white/5 text-white' : 'bg-slate-100 text-slate-600')}`}
            >
              <Search className="w-5 h-5" />
            </button>
            <AnimatePresence>
              {isSearchOpen && (
                <motion.div 
                  initial={{ opacity: 0, scale: 0.9, y: 10 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.9, y: 10 }}
                  className="absolute top-full mt-3 end-0 bg-brand-navy border border-white/10 p-2 rounded-2xl shadow-2xl w-[250px] z-[60]"
                >
                  <input 
                    autoFocus
                    type="text" 
                    placeholder={t('search')}
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full h-12 bg-white/5 border border-white/10 rounded-xl px-4 text-sm font-bold text-white focus:border-brand-gold/50 outline-none"
                  />
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* New Ad Button */}
          <button 
            onClick={() => useStore.getState().setAddProperty(true)}
            className="w-10 h-10 gold-gradient rounded-xl flex items-center justify-center text-brand-navy shadow-lg shadow-brand-gold/20 hover:scale-105 transition-transform"
          >
            <Plus className="w-6 h-6" />
          </button>

          {/* Profile Avatar */}
          <button 
            onClick={() => setActiveTab('profile')}
            className={`w-10 h-10 rounded-full border-2 overflow-hidden hover:scale-105 transition-transform ${activeTab === 'profile' ? 'border-brand-gold shadow-lg shadow-brand-gold/20' : 'border-white/10'}`}
          >
            <img src={user?.avatar} className="w-full h-full object-cover" alt="Profile" />
          </button>
        </div>
      </div>

      {/* Sub-Header: Balance & Filters (Dynamic) */}
      <div className={`px-4 py-2 border-t flex items-center justify-between gap-3 ${theme === 'dark' ? 'border-white/5 bg-white/2' : 'border-slate-100 bg-white'}`}>
        <div className="flex items-center gap-3">
          <LocationFilter />
          <div className="w-px h-4 bg-white/10 hidden md:block" />
          <div className="hidden md:flex items-center gap-4 text-[10px] font-black uppercase tracking-widest text-white/40">
            <button onClick={() => setActiveTab('feed')} className={activeTab === 'feed' ? 'text-brand-gold' : ''}>العقارات</button>
            <button onClick={() => setActiveTab('mining')} className={activeTab === 'mining' ? 'text-brand-gold' : ''}>التعدين</button>
            <button onClick={() => setActiveTab('my-ads')} className={activeTab === 'my-ads' ? 'text-brand-gold' : ''}>إعلاناتي</button>
          </div>
        </div>

        <button 
          onClick={() => setActiveTab('profile')}
          className="flex items-center gap-2 bg-brand-gold/10 border border-brand-gold/20 px-3 py-1.5 rounded-xl hover:bg-brand-gold/20 transition-all"
        >
          <span className="text-xs font-black text-brand-gold">{((user?.balance || 0) + unclaimedMining).toFixed(2)}</span>
          <img src={useStore.getState().coinLogoUrl} className="w-4 h-4 object-contain" alt="Coin" />
        </button>
      </div>

      {/* News Ticker (Thin) */}
      <div className={`${theme === 'dark' ? 'bg-brand-gold/5 border-y border-brand-gold/10' : 'bg-brand-gold/10 border-y border-brand-gold/20'} py-1.5 overflow-hidden whitespace-nowrap`}>
        <motion.div 
          animate={{ x: [0, -500] }}
          transition={{ duration: 30, repeat: Infinity, ease: "linear" }}
          className="flex items-center gap-12 text-[8px] font-black text-brand-gold uppercase tracking-[0.2em]"
        >
          {[...Array(10)].map((_, i) => (
            <div key={i} className="flex items-center gap-2">
              <Sparkles className="w-3 h-3 animate-pulse" />
              {t('slogan')}
            </div>
          ))}
        </motion.div>
      </div>
    </div>
  );
}
