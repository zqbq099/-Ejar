import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  X, Settings, Home, Heart, Wallet, LayoutGrid, LogOut, 
  ShieldCheck, Cloud, User as UserIcon, ChevronLeft
} from 'lucide-react';
import { useStore } from '../store/useStore';

export function SideMenu() {
  const { isMenuOpen, toggleMenu, user, setActiveTab } = useStore();

  if (!isMenuOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[2000] flex justify-end">
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={toggleMenu}
          className="absolute inset-0 bg-brand-navy/60"
        />
        
        <motion.div 
          initial={{ x: '100%' }}
          animate={{ x: 0 }}
          exit={{ x: '100%' }}
          className="relative w-full max-w-[320px] h-full bg-brand-navy border-r border-white/5 flex flex-col"
        >
          {/* Header */}
          <div className="p-8 flex justify-between items-center">
            <button 
              onClick={() => { setActiveTab('profile'); toggleMenu(); }}
              className="p-2 text-brand-gold hover:bg-white/5 rounded-xl transition-all"
            >
              <Settings className="w-6 h-6" />
            </button>
            <button onClick={toggleMenu} className="p-2 text-white/40 hover:text-white">
              <X className="w-8 h-8" />
            </button>
          </div>

          {/* User Profile Summary */}
          <div className="px-8 pb-8">
            <button 
              onClick={() => { setActiveTab('profile'); toggleMenu(); }}
              className="w-full text-right bg-white/5 rounded-[32px] p-6 border-2 border-brand-gold/20 relative overflow-hidden group hover:bg-white/10 transition-all"
            >
              <div className="absolute top-0 right-0 w-32 h-32 bg-brand-gold/5 blur-3xl -translate-y-1/2 translate-x-1/2" />
              
              <div className="flex items-center gap-4">
                <div className="relative">
                  <img src={user?.avatar} className="w-16 h-16 rounded-3xl border-2 border-brand-gold object-cover" />
                  <div className="absolute -top-2 -right-2 w-8 h-8 gold-gradient rounded-xl flex items-center justify-center text-brand-navy shadow-lg">
                    <ShieldCheck className="w-5 h-5" />
                  </div>
                </div>
                <div className="space-y-1">
                  <h3 className="text-xl font-black">{user?.name}</h3>
                  <p className="text-[10px] font-black text-brand-gold uppercase tracking-widest">{user?.rank}</p>
                </div>
              </div>
            </button>
          </div>

          {/* Connectivity Status */}
          <div className="px-8 mb-8">
            <div className="flex items-center justify-between px-4 py-2 bg-white/5 rounded-xl border border-white/5">
              <div className="flex items-center gap-2 text-[8px] font-black text-green-500 uppercase tracking-widest">
                <ShieldCheck className="w-3 h-3" />
                Secure
              </div>
              <div className="flex items-center gap-2 text-[8px] font-black text-white/20 uppercase tracking-widest">
                Cloud Connectivity
                <Cloud className="w-3 h-3" />
              </div>
            </div>
          </div>

          {/* Navigation */}
          <div className="flex-1 px-4 space-y-2">
            <p className="px-4 text-[10px] font-black text-brand-gold uppercase tracking-[0.3em] mb-4">التنقل الرئيسي</p>
            
            <MenuButton 
              icon={<Home className="w-6 h-6" />} 
              label="الرئيسية" 
              onClick={() => { setActiveTab('feed'); toggleMenu(); }} 
            />
            <MenuButton 
              icon={<Heart className="w-6 h-6" />} 
              label="العقارات المفضلة" 
              onClick={() => { setActiveTab('favorites'); toggleMenu(); }} 
            />
            <MenuButton 
              icon={<Wallet className="w-6 h-6" />} 
              label="المحفظة والقروش" 
              onClick={() => { setActiveTab('mining'); toggleMenu(); }} 
            />
            <MenuButton 
              icon={<LayoutGrid className="w-6 h-6" />} 
              label="إعلاناتي وحالاتها" 
              badge="4"
              onClick={() => { setActiveTab('my-ads'); toggleMenu(); }} 
            />
            {user?.isAdmin && (
              <MenuButton 
                icon={<ShieldCheck className="w-6 h-6" />} 
                label="غرفة العمليات" 
                onClick={() => { setActiveTab('admin'); toggleMenu(); }} 
              />
            )}
          </div>

          {/* Logout */}
          <div className="p-8">
            <button 
              onClick={() => {
                alert('تم تسجيل الخروج بنجاح');
                window.location.reload();
              }}
              className="w-full h-16 bg-white/5 rounded-2xl flex items-center justify-center gap-4 text-red-500 font-black hover:bg-red-500/10 transition-all border border-white/5"
            >
              <LogOut className="w-6 h-6" />
              تسجيل الخروج
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}

function MenuButton({ icon, label, onClick, badge }: { icon: any, label: string, onClick: () => void, badge?: string }) {
  return (
    <button 
      onClick={onClick}
      className="w-full flex items-center justify-between p-4 rounded-2xl hover:bg-white/5 transition-all group"
    >
      <div className="flex items-center gap-4">
        <div className="text-white/20 group-hover:text-brand-gold transition-colors">{icon}</div>
        <span className="font-bold text-lg text-white/80 group-hover:text-white">{label}</span>
      </div>
      <div className="flex items-center gap-2">
        {badge && (
          <div className="w-6 h-6 gold-gradient rounded-full flex items-center justify-center overflow-hidden border border-brand-gold/20 relative">
            <img src={useStore.getState().coinLogoUrl} className="w-full h-full object-cover opacity-40" alt="Qirsh" />
            <span className="absolute inset-0 flex items-center justify-center text-[10px] font-black text-brand-navy">
              {badge}
            </span>
          </div>
        )}
        <ChevronLeft className="w-4 h-4 text-white/10 group-hover:text-brand-gold transition-colors" />
      </div>
    </button>
  );
}
