import React, { useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { MapPin, Phone, Heart, Grid, Plus, X, List, Star, Eye, CheckCircle2, Map as MapIcon } from 'lucide-react';
import { useStore, Property } from '../store/useStore';
import { PropertyDetail } from './PropertyDetail';
import { MapView } from './MapView';

interface HeartAnimation {
  id: number;
  x: number;
  y: number;
}

export function PropertyCard({ property, viewMode }: { property: Property, viewMode: 'list' | 'grid' }) {
  const { toggleFavorite, favorites, setSelectedProperty, setTaqiyaCall, setAddProperty, setViewMode } = useStore();
  const isFavorite = favorites.includes(property.id);
  const [hearts, setHearts] = useState<HeartAnimation[]>([]);
  const lastClickTime = useRef<number>(0);
  const clickTimer = useRef<NodeJS.Timeout | null>(null);

  const handleInteraction = (e: React.MouseEvent | React.TouchEvent) => {
    const now = Date.now();
    const DOUBLE_CLICK_DELAY = 300;
    
    // Get coordinates
    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
    const x = ('touches' in e) ? e.touches[0].clientX - rect.left : (e as React.MouseEvent).clientX - rect.left;
    const y = ('touches' in e) ? e.touches[0].clientY - rect.top : (e as React.MouseEvent).clientY - rect.top;

    if (now - lastClickTime.current < DOUBLE_CLICK_DELAY) {
      // Double Click
      if (clickTimer.current) clearTimeout(clickTimer.current);
      
      // Trigger Heart Animation
      const newHeart = { id: now, x, y };
      setHearts(prev => [...prev, newHeart]);
      setTimeout(() => {
        setHearts(prev => prev.filter(h => h.id !== newHeart.id));
      }, 1000);

      // Toggle Favorite if not already
      if (!isFavorite) toggleFavorite(property.id);
      
      lastClickTime.current = 0;
    } else {
      // Single Click - OPEN INSTANTLY
      lastClickTime.current = now;
      setSelectedProperty(property);
    }
  };

  if (viewMode === 'grid') {
    return (
      <motion.div 
        layout
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className={`relative aspect-[3/4] rounded-3xl overflow-hidden border-2 group transition-all duration-500 ${property.isGolden ? 'border-brand-gold shadow-[0_0_20px_rgba(242,125,38,0.3)]' : 'border-brand-gold/10'}`}
      >
        <img 
          src={property.images?.[0] || 'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?auto=format&fit=crop&w=800&q=80'} 
          className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
          alt={property.title}
          onClick={(e) => handleInteraction(e)}
          onError={(e) => {
            const target = e.target as HTMLImageElement;
            if (!target.src.includes('1564013799919')) {
              target.src = 'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?auto=format&fit=crop&w=800&q=80';
            }
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-brand-navy/80 via-transparent to-transparent pointer-events-none" />
        
        <div className="absolute bottom-3 left-3 right-3 pointer-events-none">
          <p className="text-[10px] font-black text-brand-gold truncate">{property.title}</p>
          <p className="text-xs font-black text-white">{property.price.toLocaleString()} {property.currency}</p>
        </div>

        <div className="absolute top-3 right-3 flex flex-col gap-2 items-end">
          <button 
            onClick={(e) => { e.stopPropagation(); toggleFavorite(property.id); }}
            className={`p-2 bg-white/5 rounded-xl text-white border border-white/5 ${isFavorite ? 'bg-brand-gold text-brand-navy' : ''}`}
          >
            <Heart className={`w-4 h-4 ${isFavorite ? 'fill-current' : ''}`} />
          </button>
          {property.isGolden && (
            <div className="gold-gradient px-2 py-0.5 rounded-lg border border-brand-gold/50 shadow-lg">
              <Star className="w-3 h-3 text-brand-navy fill-current" />
            </div>
          )}
        </div>

        {/* Heart Animations */}
        <AnimatePresence>
          {hearts.map(heart => (
            <motion.div
              key={heart.id}
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: [0, 1.5, 1], opacity: [0, 1, 0] }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.6, ease: "easeOut" }}
              style={{ position: 'absolute', left: heart.x - 25, top: heart.y - 25, pointerEvents: 'none', zIndex: 50 }}
            >
              <Heart className="w-12 h-12 text-brand-gold fill-current drop-shadow-2xl" />
            </motion.div>
          ))}
        </AnimatePresence>
      </motion.div>
    );
  }

  return (
      <motion.div 
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        className={`relative w-full h-[90vh] snap-start overflow-hidden rounded-[40px] border-4 transition-all duration-500 ${property.isGolden ? 'border-brand-gold shadow-[0_0_40px_rgba(242,125,38,0.2)]' : 'border-brand-gold/20'}`}
      >
        {/* Background Image */}
        <img 
          src={property.images?.[0] || 'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?auto=format&fit=crop&w=800&q=80'} 
          className="absolute inset-0 w-full h-full object-cover cursor-pointer"
          alt={property.title}
          onClick={(e) => handleInteraction(e)}
          onError={(e) => {
            const target = e.target as HTMLImageElement;
            if (!target.src.includes('1564013799919')) {
              target.src = 'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?auto=format&fit=crop&w=800&q=80';
            }
          }}
        />
        
        {/* Heart Animations Overlay */}
        <AnimatePresence>
          {hearts.map(heart => (
            <motion.div
              key={heart.id}
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: [0, 1.5, 1], opacity: [0, 1, 0] }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.6, ease: "easeOut" }}
              style={{ position: 'absolute', left: heart.x - 40, top: heart.y - 40, pointerEvents: 'none', zIndex: 50 }}
            >
              <Heart className="w-20 h-20 text-brand-gold fill-current drop-shadow-2xl" />
            </motion.div>
          ))}
        </AnimatePresence>
        
        {/* Gradient Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-brand-navy via-transparent to-brand-navy/40 pointer-events-none" />

        {/* Top Badges */}
        <div className="absolute top-8 left-8 right-8 flex justify-between items-start">
          <div className="flex flex-col gap-2 items-start">
            <div className="bg-brand-gold/90 px-4 py-1.5 rounded-xl flex items-center gap-2 border border-brand-navy/20 shadow-lg">
              <CheckCircle2 className="w-4 h-4 text-brand-navy" />
              <span className="text-[10px] font-black text-brand-navy uppercase tracking-widest">موثق</span>
            </div>
            {property.isGolden && (
              <motion.div 
                initial={{ x: -20, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                className="gold-gradient px-4 py-1.5 rounded-xl flex items-center gap-2 border border-brand-gold/50 shadow-[0_0_20px_rgba(242,125,38,0.4)]"
              >
                <Star className="w-4 h-4 text-brand-navy fill-current" />
                <span className="text-[10px] font-black text-brand-navy uppercase tracking-widest">إعلان ذهبي</span>
              </motion.div>
            )}
          </div>
          <button 
            onClick={() => alert('هذا العقار يعتبر "لقطة" نظراً لسعره المميز مقارنة بمواصفاته')}
            className="bg-brand-gold px-4 py-1.5 rounded-xl text-[10px] font-black text-brand-navy uppercase tracking-widest hover:scale-105 transition-transform shadow-lg"
          >
            لقطة
          </button>
        </div>

      {/* Bottom Info Overlay */}
      <div className="absolute bottom-0 left-0 right-0 p-8 pb-12 pointer-events-none">
        <div className="bg-gradient-to-t from-brand-navy via-brand-navy/60 to-transparent absolute inset-0 -top-20 pointer-events-none" />
        
        <div className="relative z-10 space-y-3 pointer-events-auto">
          {/* Price & Tag */}
          <div className="flex items-center gap-2">
            <div className="bg-brand-gold px-3 py-1 rounded-lg text-[10px] font-black text-brand-navy shadow-lg shadow-brand-gold/20">
              {property.price.toLocaleString()} {property.currency}
            </div>
            <span className="text-[10px] font-black text-brand-gold/60 uppercase tracking-widest">{property.type}</span>
          </div>
          
          {/* Title */}
          <h2 className="text-3xl font-black text-white leading-tight drop-shadow-2xl">
            {property.title}
          </h2>
          
          {/* Location */}
          <button 
            onClick={() => window.open(`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(property.location.address)}`, '_blank')}
            className="flex items-center gap-2 text-brand-gold/80 hover:text-brand-gold group transition-colors"
          >
            <MapPin className="w-4 h-4" />
            <span className="text-xs font-bold leading-none">{property.location.address}</span>
          </button>
        </div>

        {/* Action Buttons Row */}
        <div className="relative z-10 flex items-center justify-between mt-8 pointer-events-auto">
          <div className="flex gap-4">
             <button 
              onClick={() => toggleFavorite(property.id)}
              className={`w-14 h-14 rounded-2xl flex items-center justify-center transition-all border ${isFavorite ? 'bg-brand-gold text-brand-navy border-brand-gold' : 'bg-white/5 border-white/10 text-white'}`}
            >
              <Heart className={`w-6 h-6 ${isFavorite ? 'fill-current' : ''}`} />
            </button>
             <button 
              onClick={() => setViewMode('grid')}
              className="w-14 h-14 bg-white/5 border border-white/10 rounded-2xl flex items-center justify-center text-white"
            >
              <Grid className="w-6 h-6" />
            </button>
          </div>

          <div className="flex flex-col items-center gap-1">
            <button 
              onClick={() => setTaqiyaCall(true)}
              className="w-20 h-20 gold-gradient rounded-full flex items-center justify-center text-brand-navy shadow-xl shadow-brand-gold/30 hover:scale-105 transition-transform"
            >
              <Phone className="w-9 h-9 fill-current" />
            </button>
            <span className="text-[8px] font-black text-brand-gold uppercase tracking-[0.2em] mt-1">اتصال تقيّة</span>
          </div>
        </div>
      </div>

      {/* Floating Add Button & Brand Mark */}
      <div className="absolute top-1/2 -translate-y-1/2 right-4 flex flex-col gap-4 z-20">
        <button 
          onClick={() => setAddProperty(true)}
          className="w-12 h-12 bg-brand-gold rounded-full flex items-center justify-center text-brand-navy shadow-lg shadow-brand-gold/40 hover:scale-110 transition-transform"
        >
          <Plus className="w-6 h-6" />
        </button>
      </div>

      <button 
        onClick={() => alert('إيجار الفاخرة - منصة العقارات الأولى في اليمن')}
        className="absolute bottom-8 left-8 z-20 hover:scale-110 transition-transform"
      >
        <div className="w-12 h-12 bg-brand-navy rounded-full flex items-center justify-center border-2 border-brand-gold/30 overflow-hidden">
          <img src={useStore.getState().logoUrl} className="w-full h-full object-cover" alt="Logo" />
        </div>
      </button>
    </motion.div>
  );
}

export function PropertyFeed() {
  const { properties, selectedProperty, setSelectedProperty, searchQuery, locationFilter, viewMode, setViewMode, isStoryOpen } = useStore();

  const filteredProperties = properties
    .filter(p => {
      const matchesSearch = p.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.location.address.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.location.city.toLowerCase().includes(searchQuery.toLowerCase());
      
      const matchesLocation = !locationFilter || 
        p.location.city.includes(locationFilter) || 
        p.location.neighborhood.includes(locationFilter) ||
        p.location.address.includes(locationFilter);

      return matchesSearch && matchesLocation;
    })
    .sort((a, b) => {
      if (a.isGolden && !b.isGolden) return -1;
      if (!a.isGolden && b.isGolden) return 1;
      return 0;
    });

  const newsItems = [
    "فرصة ملكية: فيلا قصر المحلا في المكلا",
    "عاجل: شقة رويال سويت في حي السبعين",
    "فرصة ملكية: فيلا جوهرة البحر في عدن",
    "مرحباً بكم في إيجار المنصة الرقمية الأفخم للعقارات"
  ];

  return (
    <div className={`relative pb-24 pt-4 ${viewMode === 'list' ? 'snap-y snap-mandatory' : ''}`}>
      {viewMode === 'map' ? (
        <div className="h-[calc(100vh-100px)]">
          <MapView />
        </div>
      ) : (
        <div className={`p-4 ${viewMode === 'list' ? 'space-y-4' : 'grid grid-cols-2 gap-4 pb-24'}`}>
          {(viewMode === 'grid' || viewMode === 'list') && (
            <div className="col-span-2 flex justify-between items-center mb-2">
              <h3 className="text-brand-gold font-black uppercase tracking-widest text-xs">العقارات المتاحة</h3>
              <div className="flex gap-2">
                <button 
                  onClick={() => setViewMode('map')}
                  className="flex items-center gap-2 bg-white/5 border border-white/5 px-4 py-2 rounded-xl text-xs font-bold text-white hover:bg-brand-gold hover:text-brand-navy transition-all"
                >
                  <MapIcon className="w-4 h-4" />
                  الخريطة
                </button>
                {viewMode === 'grid' ? (
                  <button 
                    onClick={() => setViewMode('list')}
                    className="flex items-center gap-2 bg-white/5 border border-white/5 px-4 py-2 rounded-xl text-xs font-bold text-white"
                  >
                    <List className="w-4 h-4" />
                    عرض القائمة
                  </button>
                ) : (
                  <button 
                    onClick={() => setViewMode('grid')}
                    className="flex items-center gap-2 bg-white/5 border border-white/5 px-4 py-2 rounded-xl text-xs font-bold text-white"
                  >
                    <Grid className="w-4 h-4" />
                    عرض الشبكة
                  </button>
                )}
              </div>
            </div>
          )}
          {filteredProperties.map(p => (
            <PropertyCard key={p.id} property={p} viewMode={viewMode} />
          ))}
        </div>
      )}

      {/* Map Toggle (Floating) */}
      {viewMode === 'map' && (
        <button 
          onClick={() => setViewMode('list')}
          className="fixed bottom-24 left-1/2 -translate-x-1/2 z-[2000] bg-brand-gold px-8 py-3 rounded-full text-brand-navy font-black shadow-2xl flex items-center gap-2 hover:scale-110 transition-transform"
        >
          <List className="w-5 h-5" />
          عرض القائمة
        </button>
      )}

      {/* Property Detail Modal */}
      <AnimatePresence>
        {selectedProperty && (
          <PropertyDetail 
            property={selectedProperty} 
            onClose={() => setSelectedProperty(null)} 
          />
        )}
      </AnimatePresence>
    </div>
  );
}
