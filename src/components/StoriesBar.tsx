import React from 'react';
import { motion } from 'motion/react';
import { useStore } from '../store/useStore';
import { Plus, Star } from 'lucide-react';

export function StoriesBar() {
  const { properties, setStoryOpen, setAddProperty } = useStore();
  const stories = properties.slice(0, 5); // Use first 5 as stories

  return (
    <div className="flex gap-4 px-4 py-6 overflow-x-auto hide-scrollbar bg-brand-navy border-b border-brand-gold/10">
      {/* Add Story Button */}
      <div className="flex flex-col items-center gap-2 shrink-0">
        <button 
          onClick={() => setAddProperty(true)}
          className="w-16 h-16 rounded-full bg-white/5 border-2 border-dashed border-white/20 flex items-center justify-center text-white/40 hover:text-brand-gold hover:border-brand-gold transition-all"
        >
          <Plus className="w-8 h-8" />
        </button>
        <span className="text-[8px] font-black text-white/40 uppercase tracking-widest">إضافة قصة</span>
      </div>

      {/* Property Stories */}
      {stories.map((property, index) => (
        <div 
          key={property.id}
          className="flex flex-col items-center gap-2 shrink-0"
          onClick={() => setStoryOpen(true, index)}
        >
          <div className={`w-16 h-16 rounded-full p-0.5 border-2 transition-all cursor-pointer ${property.isGolden ? 'border-brand-gold shadow-[0_0_10px_rgba(242,125,38,0.5)]' : 'border-white/20'}`}>
            <div className="w-full h-full rounded-full overflow-hidden relative">
              <img 
                src={property.images[0]} 
                className="w-full h-full object-cover" 
                alt={property.title} 
              />
              {property.isGolden && (
                <div className="absolute inset-0 bg-brand-gold/20 flex items-center justify-center">
                  <Star className="w-4 h-4 text-brand-gold fill-current" />
                </div>
              )}
            </div>
          </div>
          <span className={`text-[8px] font-black uppercase tracking-widest truncate w-16 text-center ${property.isGolden ? 'text-brand-gold' : 'text-white/40'}`}>
            {property.location.neighborhood}
          </span>
        </div>
      ))}
    </div>
  );
}
