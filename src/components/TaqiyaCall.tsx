import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Phone, X, Mic, Activity } from 'lucide-react';
import { useStore } from '../store/useStore';

export function TaqiyaCall() {
  const { isTaqiyaCallOpen, setTaqiyaCall } = useStore();
  const [status, setStatus] = useState<'incoming' | 'active' | 'finished'>('incoming');

  if (!isTaqiyaCallOpen) return null;

  const handleClose = () => {
    setTaqiyaCall(false);
    setStatus('incoming');
  };

  return (
    <div className="fixed inset-0 z-[4000] bg-brand-navy flex flex-col items-center justify-between p-12 overflow-hidden">
      {/* Background Glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-brand-gold/5 blur-[120px] rounded-full" />

      {/* Header */}
      <div className="relative w-full flex justify-between items-center">
        <div className="flex items-center gap-2 text-white/40 text-[10px] font-black tracking-widest uppercase">
          <Activity className="w-3 h-3 text-brand-gold animate-pulse" />
          {status === 'incoming' ? 'AI Standby' : 'Neural Link Active'}
        </div>
        <button onClick={handleClose} className="p-2 text-white/40 hover:text-white">
          <X className="w-6 h-6" />
        </button>
      </div>

      {/* Central Visual */}
      <div className="relative flex flex-col items-center gap-12">
        <motion.div 
          animate={{ 
            scale: status === 'active' ? [1, 1.05, 1] : 1,
            rotate: status === 'active' ? [0, 5, -5, 0] : 0
          }}
          transition={{ duration: 4, repeat: Infinity }}
          className="relative w-64 h-64 flex items-center justify-center"
        >
          {/* Outer Ring */}
          <div className="absolute inset-0 border-2 border-brand-gold/20 rounded-[60px] rotate-45" />
          <div className="absolute inset-4 border border-brand-gold/40 rounded-[50px] -rotate-12" />
          
          {/* Logo Container */}
          <div className="w-48 h-48 glass-card rounded-[40px] flex items-center justify-center p-8">
            <svg viewBox="0 0 100 100" className="w-full h-full text-brand-gold">
              <path d="M20,40 Q50,20 80,40 T80,60 Q50,80 20,60 T20,40" fill="none" stroke="currentColor" strokeWidth="4" />
              <path d="M25,50 Q50,35 75,50 T75,65 Q50,80 25,65 T25,50" fill="none" stroke="currentColor" strokeWidth="2" opacity="0.5" />
              <circle cx="70" cy="30" r="3" fill="currentColor" className="animate-pulse" />
            </svg>
          </div>
        </motion.div>

        <div className="text-center space-y-2">
          <h1 className="text-5xl font-black tracking-tighter">TAQIYA | تقيّة</h1>
          <p className="text-brand-gold text-xs font-black tracking-[0.3em] uppercase">Quantum AI Core ⚡</p>
        </div>
      </div>

      {/* Footer / Controls */}
      <div className="relative w-full max-w-md">
        {status === 'incoming' ? (
          <div className="flex justify-around items-center">
            <div className="flex flex-col items-center gap-4">
              <button 
                onClick={() => setStatus('active')}
                className="w-20 h-20 bg-green-500 rounded-full flex items-center justify-center text-white shadow-2xl shadow-green-500/40 hover:scale-110 transition-transform"
              >
                <Phone className="w-8 h-8 fill-current" />
              </button>
              <span className="text-green-500 font-black text-sm">رد وبدء</span>
            </div>
            <div className="flex flex-col items-center gap-4">
              <button 
                onClick={handleClose}
                className="w-20 h-20 bg-white/5 border border-white/10 rounded-full flex items-center justify-center text-white/40 hover:bg-white/10 transition-all"
              >
                <X className="w-8 h-8" />
              </button>
              <span className="text-white/40 font-black text-sm">تراجع</span>
            </div>
          </div>
        ) : (
          <div className="space-y-12">
            {/* Waveform */}
            <div className="flex justify-center items-end gap-1 h-12">
              {[...Array(12)].map((_, i) => (
                <motion.div
                  key={i}
                  animate={{ height: [8, Math.random() * 40 + 8, 8] }}
                  transition={{ duration: 0.5, repeat: Infinity, delay: i * 0.05 }}
                  className="w-1.5 bg-brand-gold rounded-full"
                />
              ))}
            </div>

            <div className="glass-card rounded-3xl p-6 border-l-4 border-l-brand-gold">
              <div className="flex items-center gap-2 text-brand-gold text-[10px] font-black mb-2">
                <Mic className="w-3 h-3" />
                المعالج يستمع الآن...
              </div>
              <p className="text-lg font-bold leading-relaxed italic text-white/80">
                تقيّة تنتظر وصفك للعقار الفاخر...
              </p>
            </div>

            <div className="flex justify-center">
              <button 
                onClick={handleClose}
                className="w-20 h-20 bg-red-500 rounded-full flex items-center justify-center text-white shadow-2xl shadow-red-500/40 hover:scale-110 transition-transform"
              >
                <X className="w-8 h-8" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
