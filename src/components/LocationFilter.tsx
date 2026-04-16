import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { MapPin, Search, X, Navigation, Star } from 'lucide-react';
import { useStore } from '../store/useStore';

const YEMEN_LOCATIONS = [
  { city: 'صنعاء', neighborhoods: ['حدة', 'السبعين', 'بيت بوس', 'الأصبحي', 'الروضة', 'حي النهضة'] },
  { city: 'عدن', neighborhoods: ['خورمكسر', 'المنصورة', 'المعلا', 'كريتر', 'الشيخ عثمان'] },
  { city: 'تعز', neighborhoods: ['الحوبان', 'حي المسبح', 'شارع جمال', 'بير باشا'] },
  { city: 'المكلا', neighborhoods: ['حي السلام', 'فوة', 'الديس', 'روكب'] },
  { city: 'إب', neighborhoods: ['حي الجامعة', 'الظهار', 'المشنة'] },
];

export function LocationFilter() {
  const { locationFilter, setLocationFilter } = useStore();
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState<{ city: string, neighborhood?: string }[]>([]);

  useEffect(() => {
    const searchLocations = async () => {
      if (query.length < 2) {
        setSuggestions([]);
        return;
      }

      try {
        // Use OpenStreetMap Nominatim for free geocoding (Yemen only)
        const response = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}&countrycodes=ye&addressdetails=1&limit=6`);
        const data = await response.json();
        
        const filtered = data.map((item: any) => ({
          city: item.address.city || item.address.state || item.address.town || 'اليمن',
          neighborhood: item.display_name.split(',')[0]
        }));
        
        setSuggestions(filtered);
      } catch (error) {
        console.error("Geocoding failed:", error);
        // Fallback to local list if API fails
        const localFiltered: { city: string, neighborhood?: string }[] = [];
        YEMEN_LOCATIONS.forEach(loc => {
          if (loc.city.includes(query)) localFiltered.push({ city: loc.city });
          loc.neighborhoods.forEach(n => {
            if (n.includes(query)) localFiltered.push({ city: loc.city, neighborhood: n });
          });
        });
        setSuggestions(localFiltered.slice(0, 6));
      }
    };

    const timeoutId = setTimeout(searchLocations, 500);
    return () => clearTimeout(timeoutId);
  }, [query]);

  const handleCurrentLocation = () => {
    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition((position) => {
        setLocationFilter("موقعي الحالي");
        setIsOpen(false);
      });
    } else {
      alert("المتصفح لا يدعم تحديد الموقع");
    }
  };

  const handleSelect = (city: string, neighborhood?: string) => {
    const filter = neighborhood ? `${neighborhood}، ${city}` : city;
    setLocationFilter(filter);
    setQuery(filter);
    setIsOpen(false);
  };

  return (
    <div className="relative">
      <div 
        onClick={() => setIsOpen(true)}
        className="flex items-center gap-2 bg-white/5 border border-white/10 rounded-xl px-4 h-10 cursor-pointer hover:border-brand-gold/30 transition-all"
      >
        <MapPin className={`w-4 h-4 ${locationFilter ? 'text-brand-gold' : 'text-white/20'}`} />
        <span className={`text-[10px] font-black uppercase tracking-widest truncate max-w-[80px] ${locationFilter ? 'text-brand-gold' : 'text-white/40'}`}>
          {locationFilter || 'الموقع'}
        </span>
      </div>

      <AnimatePresence>
        {isOpen && (
          <>
            <div 
              className="fixed inset-0 z-[100] bg-brand-navy/60 backdrop-blur-sm"
              onClick={() => setIsOpen(false)}
            />
            <motion.div 
              initial={{ opacity: 0, y: 10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.95 }}
              className="absolute top-12 left-0 right-0 w-[280px] bg-brand-navy border border-brand-gold/20 rounded-2xl shadow-2xl z-[110] overflow-hidden"
            >
              <div className="p-4 border-b border-white/5">
                <div className="relative">
                  <input 
                    autoFocus
                    type="text" 
                    placeholder="ابحث عن مدينة أو حي..."
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    className="w-full h-10 bg-white/5 border border-white/10 rounded-xl px-4 pr-10 text-xs font-bold outline-none focus:border-brand-gold/50 transition-all"
                  />
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/20" />
                </div>
              </div>

              <div className="max-h-[300px] overflow-y-auto p-2 space-y-1">
                <button 
                  onClick={handleCurrentLocation}
                  className="w-full flex items-center gap-3 p-3 hover:bg-brand-gold/10 rounded-xl transition-all text-right group mb-2 border border-brand-gold/20"
                >
                  <div className="w-8 h-8 rounded-lg bg-brand-gold/10 flex items-center justify-center text-brand-gold">
                    <Navigation className="w-4 h-4" />
                  </div>
                  <span className="text-xs font-black text-brand-gold">استخدام موقعي الحالي</span>
                </button>

                {query.length === 0 && (
                  <div className="p-2">
                    <p className="text-[8px] font-black text-white/20 uppercase tracking-widest mb-2 px-2">المدن الكبرى</p>
                    <div className="grid grid-cols-2 gap-2">
                      {YEMEN_LOCATIONS.map(loc => (
                        <button 
                          key={loc.city}
                          onClick={() => handleSelect(loc.city)}
                          className="flex items-center gap-2 p-2 bg-white/5 rounded-lg hover:bg-brand-gold/10 transition-all text-right"
                        >
                          <Navigation className="w-3 h-3 text-brand-gold" />
                          <span className="text-[10px] font-bold">{loc.city}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {suggestions.map((s, i) => (
                  <button 
                    key={i}
                    onClick={() => handleSelect(s.city, s.neighborhood)}
                    className="w-full flex items-center gap-3 p-3 hover:bg-white/5 rounded-xl transition-all text-right group"
                  >
                    <div className="w-8 h-8 rounded-lg bg-brand-gold/10 flex items-center justify-center text-brand-gold group-hover:bg-brand-gold group-hover:text-brand-navy transition-all">
                      <MapPin className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="text-xs font-black text-white">{s.neighborhood || s.city}</p>
                      {s.neighborhood && <p className="text-[8px] font-bold text-white/40">{s.city}</p>}
                    </div>
                  </button>
                ))}

                {query.length > 0 && suggestions.length === 0 && (
                  <div className="p-8 text-center space-y-2">
                    <Search className="w-8 h-8 text-white/10 mx-auto" />
                    <p className="text-[10px] font-bold text-white/40">لم نجد نتائج لـ "{query}"</p>
                  </div>
                )}
              </div>

              {locationFilter && (
                <button 
                  onClick={() => { setLocationFilter(''); setQuery(''); setIsOpen(false); }}
                  className="w-full p-3 bg-white/5 text-[10px] font-black text-brand-gold uppercase tracking-widest hover:bg-brand-gold/10 transition-all border-t border-white/5"
                >
                  إلغاه الفلتر
                </button>
              )}

              <div className="p-2 text-center border-t border-white/5">
                <p className="text-[8px] font-bold text-white/20 uppercase tracking-widest">Powered by Google Maps</p>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
