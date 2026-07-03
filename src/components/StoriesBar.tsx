import React from 'react';
import { motion } from 'motion/react';
import { useStore } from '../store/useStore';
import { Plus, Star } from 'lucide-react';

export function StoriesBar() {
  const { properties, setStoryOpen, setAddProperty } = useStore();
  const stories = properties.filter(p => p.isGolden || p.images?.length > 0).slice(0, 10);
  const theme = useStore(state => state.theme);

  return (
    <div className={`flex gap-3 px-3 py-3 overflow-x-auto hide-scrollbar border-b transition-colors duration-300 ${theme === 'dark' ? 'bg-brand-navy border-brand-gold/10' : 'bg-white border-slate-100'}`}>
      {/* Add Story Button */}
      <div className="flex flex-col items-center gap-1.5 shrink-0">
        <button 
          onClick={() => setAddProperty(true)}
          className={`w-14 h-14 rounded-full flex items-center justify-center transition-all border-2 border-dashed ${theme === 'dark' ? 'bg-white/5 border-white/20 text-white/40 hover:text-brand-gold' : 'bg-slate-50 border-slate-200 text-slate-400 hover:text-brand-gold'}`}
        >
          <Plus className="w-6 h-6" />
        </button>
        <span className={`text-[8px] font-black uppercase tracking-widest ${theme === 'dark' ? 'text-white/40' : 'text-slate-400'}`}>إضافة قصة</span>
      </div>

      {/* Property Stories */}
      {stories.map((property, index) => (
        <div 
          key={property.id}
          className="flex flex-col items-center gap-1.5 shrink-0"
          onClick={() => setStoryOpen(true, index)}
        >
          <div className={`w-14 h-14 rounded-full p-0.5 border-2 transition-all cursor-pointer ${property.isGolden ? 'border-brand-gold shadow-[0_0_10px_rgba(242,125,38,0.5)]' : (theme === 'dark' ? 'border-white/20' : 'border-slate-200 hover:border-brand-gold')}`}>
            <div className="w-full h-full rounded-full overflow-hidden relative">
              <img 
                src={property.images?.[0] || 'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?auto=format&fit=crop&w=800&q=80'} 
                className="w-full h-full object-cover" 
                alt={property.title} 
                onError={(e) => {
                  const target = e.target as HTMLImageElement;
                  if (!target.src.includes('1564013799919')) {
                    target.src = 'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?auto=format&fit=crop&w=800&q=80';
                  }
                }}
              />
              {property.isGolden && (
                <div className="absolute inset-0 bg-brand-gold/20 flex items-center justify-center">
                  <Star className="w-4 h-4 text-brand-gold fill-current" />
                </div>
              )}
            </div>
          </div>
          <span className={`text-[8px] font-black uppercase tracking-widest truncate w-16 text-center ${property.isGolden ? 'text-brand-gold' : (theme === 'dark' ? 'text-white/40' : 'text-slate-500')}`}>
            {property.location.neighborhood}
          </span>
        </div>
      ))}
    </div>
  );
}
