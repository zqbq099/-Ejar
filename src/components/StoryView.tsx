import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, ChevronLeft, ChevronRight, MapPin, Phone, MessageCircle } from 'lucide-react';
import { useStore } from '../store/useStore';

export function StoryView() {
  const { isStoryOpen, activeStoryIndex, activeStoryId, setStoryOpen, properties } = useStore();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [progress, setProgress] = useState(0);
  
  // If activeStoryId is provided, we might want to show a different set or just that one.
  // Let's assume we show the boosted/golden ones as stories, or just the first few.
  const stories = properties.filter(p => p.isGolden || p.id === activeStoryId).slice(0, 10);
  const currentStory = stories[currentIndex];

  const handleNext = () => {
    if (currentIndex < stories.length - 1) {
      setCurrentIndex(prev => prev + 1);
      setProgress(0);
    } else {
      setStoryOpen(false);
    }
  };

  const handlePrev = () => {
    if (currentIndex > 0) {
      setCurrentIndex(prev => prev - 1);
      setProgress(0);
    }
  };

  useEffect(() => {
    if (activeStoryId) {
      const index = stories.findIndex(s => s.id === activeStoryId);
      if (index !== -1) setCurrentIndex(index);
    } else {
      setCurrentIndex(activeStoryIndex);
    }
  }, [activeStoryIndex, activeStoryId, stories.length]);

  useEffect(() => {
    if (!isStoryOpen) return;
    
    setProgress(0);
    const interval = setInterval(() => {
      setProgress(prev => prev + 1);
    }, 50); // 5 seconds per story

    return () => clearInterval(interval);
  }, [isStoryOpen, currentIndex]);

  useEffect(() => {
    if (progress >= 100) {
      handleNext();
    }
  }, [progress]);

  if (!isStoryOpen || !currentStory) return null;

  return (
    <AnimatePresence>
      <motion.div 
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.9 }}
        className="fixed inset-0 z-[6000] bg-black flex flex-col"
      >
        {/* Progress Bars */}
        <div className="absolute top-4 left-4 right-4 z-50 flex gap-1">
          {stories.map((_, i) => (
            <div key={i} className="h-1 flex-1 bg-white/20 rounded-full overflow-hidden">
              <div 
                className="h-full bg-brand-gold transition-all duration-50"
                style={{ width: i === currentIndex ? `${progress}%` : i < currentIndex ? '100%' : '0%' }}
              />
            </div>
          ))}
        </div>

        {/* Header */}
        <div className="absolute top-8 left-6 right-6 z-50 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full border-2 border-brand-gold p-0.5 overflow-hidden">
              <img src={currentStory.images[0]} className="w-full h-full object-cover rounded-full" alt="" />
            </div>
            <div>
              <p className="text-white font-black text-sm">{currentStory.title}</p>
              <p className="text-brand-gold text-[10px] font-bold uppercase tracking-widest">{currentStory.location.city}</p>
            </div>
          </div>
          <button onClick={() => setStoryOpen(false)} className="text-white/60 hover:text-white">
            <X className="w-8 h-8" />
          </button>
        </div>

        {/* Main Image */}
        <div className="flex-1 relative">
          <img 
            src={currentStory.images[0]} 
            className="w-full h-full object-cover" 
            alt="" 
          />
          <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-transparent to-black/80" />
          
          {/* Navigation Tap Areas */}
          <div className="absolute inset-0 flex">
            <div className="w-1/3 h-full" onClick={handlePrev} />
            <div className="w-1/3 h-full" />
            <div className="w-1/3 h-full" onClick={handleNext} />
          </div>
        </div>

        {/* Bottom Info */}
        <div className="p-8 pb-12 space-y-6 z-50">
          <div className="flex justify-between items-end">
            <div className="space-y-2">
              <div className="bg-brand-gold/20 border border-brand-gold/40 px-3 py-1 rounded-lg inline-block">
                <p className="text-[10px] font-black text-brand-gold uppercase tracking-widest">عرض حصري</p>
              </div>
              <h2 className="text-3xl font-black text-white tracking-tighter">{currentStory.title}</h2>
              <div className="flex items-center gap-2 text-brand-gold/80 font-bold">
                <MapPin className="w-4 h-4" />
                <span className="text-sm">{currentStory.location.address}</span>
              </div>
            </div>
            <div className="text-right">
              <p className="text-brand-gold font-black text-2xl">{currentStory.price.toLocaleString()} ر.ي</p>
              <p className="text-[10px] font-bold text-white/40 uppercase tracking-widest">شهرياً</p>
            </div>
          </div>

          <div className="flex gap-4">
            <button 
              onClick={() => window.open(`tel:${currentStory.ownerPhone}`)}
              className="flex-1 h-14 gold-gradient rounded-2xl flex items-center justify-center gap-2 text-brand-navy font-black"
            >
              <Phone className="w-5 h-5 fill-current" />
              اتصال الآن
            </button>
            <button 
              onClick={() => window.open(`https://wa.me/${currentStory.ownerPhone.replace(/\+/g, '')}`)}
              className="w-14 h-14 bg-white/10 rounded-2xl flex items-center justify-center text-white"
            >
              <MessageCircle className="w-6 h-6" />
            </button>
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
