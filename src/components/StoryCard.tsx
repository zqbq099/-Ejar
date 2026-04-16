// --- Ejar Story Card Engine ---
// Features: Cinematic Layout, Dual Pricing (Local/USD), QR Integration, 3X UI Scale
import React, { useRef, useImperativeHandle, forwardRef, useState, useEffect } from 'react';
import { QRCodeCanvas } from 'qrcode.react';
import html2canvas from 'html2canvas';
import { Download, Share2, MapPin, Phone, Home, Bath, Square, Crown } from 'lucide-react';
import { Property, useStore } from '../store/useStore';

export interface StoryCardRef {
  download: () => Promise<void>;
}

export const StoryCard = forwardRef<StoryCardRef, { property: Property }>(({ property }, ref) => {
  const cardRef = useRef<HTMLDivElement>(null);
  const { logoUrl } = useStore();
  const [base64Image, setBase64Image] = useState<string | null>(null);
  const [base64Logo, setBase64Logo] = useState<string | null>(null);

  // Pre-fetch images as base64 to ensure they are available for capture
  useEffect(() => {
    const fetchAsBase64 = async (url: string) => {
      if (!url) return null;
      try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 10000); // 10s timeout

        const response = await fetch(url, { 
          mode: 'cors',
          signal: controller.signal,
          referrerPolicy: 'no-referrer'
        });
        
        clearTimeout(timeoutId);
        
        if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
        
        const blob = await response.blob();
        return new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onloadend = () => resolve(reader.result as string);
          reader.onerror = reject;
          reader.readAsDataURL(blob);
        });
      } catch (e) {
        console.warn(`Failed to fetch ${url} as base64:`, e);
        return null; // Return null so we can fallback to original URL in img tag
      }
    };

    const loadImages = async () => {
      const imgData = await fetchAsBase64(property.images[0]);
      setBase64Image(imgData);
      
      const logoData = await fetchAsBase64(logoUrl);
      setBase64Logo(logoData);
    };

    loadImages();
  }, [property.images, logoUrl]);

  const downloadCard = async () => {
    if (!cardRef.current) return;
    
    try {
      // Small delay for final paint
      await new Promise(resolve => setTimeout(resolve, 500));
      console.log('Starting html2canvas capture...');

      const canvas = await html2canvas(cardRef.current, {
        useCORS: true,
        allowTaint: false, // Must be false to allow toDataURL
        backgroundColor: '#050B18',
        scale: 2,
        logging: true,
        onclone: (clonedDoc) => {
          const element = clonedDoc.getElementById('story-card-capture');
          if (element) {
            element.style.visibility = 'visible';
            element.style.display = 'flex';
            element.style.opacity = '1';
            element.style.position = 'relative';
            
            // html2canvas doesn't support backdrop-filter, so we provide a solid fallback
            const glassElements = element.querySelectorAll('.backdrop-blur-sm, .backdrop-blur-md');
            glassElements.forEach((el: any) => {
              el.style.backdropFilter = 'none';
              el.style.backgroundColor = 'rgba(212, 175, 55, 0.2)'; // Fallback for gold glass
            });
            
            const darkGlass = element.querySelectorAll('.bg-black/80.backdrop-blur-md');
            darkGlass.forEach((el: any) => {
              el.style.backdropFilter = 'none';
              el.style.backgroundColor = 'rgba(0, 0, 0, 0.95)'; // Fallback for dark glass
            });
          }
        }
      });

      console.log('Capture successful, starting download...');
      const dataUrl = canvas.toDataURL('image/png', 1.0);
      
      const link = document.createElement('a');
      link.download = `ejar-card-${property.id}.png`;
      link.href = dataUrl;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      console.log('Download triggered.');
    } catch (err) {
      console.error('Production failed:', err);
      useStore.getState().addToast('حدث خطأ أثناء إنتاج البطاقة. يرجى المحاولة مرة أخرى.', 'error');
    }
  };

  useImperativeHandle(ref, () => ({
    download: downloadCard
  }));

  const shareCard = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: property.title,
          text: `شاهد هذا العقار: ${property.title}`,
          url: window.location.href,
        });
      } catch (err) {
        if (err instanceof Error && err.name !== 'AbortError') console.error(err);
      }
    }
  };

  const mainImage = base64Image || property.images?.[0] || 'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?auto=format&fit=crop&w=800&q=80';
  const logoImage = base64Logo || logoUrl;

  return (
    <div className="space-y-6">
      <div 
        ref={cardRef}
        id="story-card-capture"
        className="w-[400px] aspect-[9/16] bg-[#050B18] relative overflow-hidden rounded-[40px] shadow-2xl flex flex-col"
        style={{ 
          transform: 'translateZ(0)',
          backfaceVisibility: 'hidden'
        }}
      >
        {/* Main Background Image with Dark Overlay */}
        <div className="absolute inset-0">
          <img 
            src={mainImage} 
            className="w-full h-full object-cover" 
            alt="" 
            crossOrigin="anonymous"
            referrerPolicy="no-referrer"
          />
          <div className="absolute inset-0 bg-black/60" />
        </div>

        {/* Top Fixed Elements */}
        <div className="relative z-10 p-8 flex justify-between items-start">
          {/* Royal Crown (Top Left) */}
          <div className="w-14 h-14 rounded-full border-2 border-[#D4AF37] flex items-center justify-center bg-[#D4AF37]/10 shadow-[0_0_15px_rgba(212,175,55,0.3)]">
            <Crown className="w-8 h-8 text-[#D4AF37] fill-[#D4AF37]/20" />
          </div>

          {/* Logo (Top Right) */}
          <div className="flex items-center gap-3 text-right">
            <div className="text-right">
              <p className="text-[#D4AF37] font-black text-sm leading-tight">أيجار الفخامة</p>
              <p className="text-[#D4AF37] font-black text-sm leading-tight">العقارية</p>
            </div>
            <div className="w-12 h-12 bg-white rounded-xl p-1.5 shadow-xl flex items-center justify-center">
              <img 
                src={logoImage} 
                className="w-full h-full object-contain" 
                alt="Logo" 
                crossOrigin="anonymous"
                referrerPolicy="no-referrer"
              />
            </div>
          </div>
        </div>

        {/* Main Content Area */}
        <div className="mt-auto relative z-10 p-8 space-y-8">
          {/* Type Badge */}
          <div className="inline-block px-5 py-1.5 rounded-full border border-[#D4AF37] bg-[#D4AF37]/10 backdrop-blur-sm">
            <p className="text-[#D4AF37] text-[10px] font-black uppercase tracking-[0.2em]">{property.type}</p>
          </div>

          {/* Title & Location */}
          <div className="space-y-3">
            <h2 className="text-4xl font-black text-white leading-[1.1] tracking-tighter drop-shadow-lg">{property.title}</h2>
            <div className="flex items-center gap-2 text-[#D4AF37]">
              <MapPin className="w-5 h-5" />
              <span className="text-base font-bold drop-shadow-md">{property.location.address}</span>
            </div>
          </div>

          {/* Features Row (Horizontal Stats) */}
          <div className="flex justify-between items-center py-8 border-y border-white/10">
            <div className="flex flex-col items-center gap-2 flex-1">
              <Square className="w-7 h-7 text-[#D4AF37]" />
              <p className="text-[10px] text-[#D4AF37] font-black uppercase tracking-widest">المساحة</p>
              <p className="text-xl text-white font-black">{property.features.area} م²</p>
            </div>
            <div className="w-px h-14 bg-white/10" />
            <div className="flex flex-col items-center gap-2 flex-1">
              <Bath className="w-7 h-7 text-[#D4AF37]" />
              <p className="text-[10px] text-[#D4AF37] font-black uppercase tracking-widest">الحمامات</p>
              <p className="text-xl text-white font-black">{property.features.bathrooms}</p>
            </div>
            <div className="w-px h-14 bg-white/10" />
            <div className="flex flex-col items-center gap-2 flex-1">
              <Home className="w-7 h-7 text-[#D4AF37]" />
              <p className="text-[10px] text-[#D4AF37] font-black uppercase tracking-widest">الغرف</p>
              <p className="text-xl text-white font-black">{property.features.rooms}</p>
            </div>
          </div>

          {/* Bottom Row: QR & Price */}
          <div className="flex justify-between items-end gap-6">
            {/* QR Code (Bottom Left) */}
            <div className="bg-white p-3 rounded-[32px] shadow-2xl shrink-0">
              <QRCodeCanvas 
                value={`https://ejar.app/p/${property.id}`} 
                size={150}
                style={{ width: '150px', height: '150px' }}
                level="H"
                includeMargin={false}
              />
            </div>

            {/* Price Section (Bottom Right) */}
            <div className="text-right space-y-2">
              <p className="text-[#D4AF37] text-[10px] font-black uppercase tracking-[0.3em]">سعر الإيجار</p>
              <div className="flex flex-col items-end">
                <p className="text-5xl font-black text-[#D4AF37] tracking-tighter leading-none">
                  {property.price.toLocaleString()} <span className="text-2xl">ر.ي</span>
                </p>
                <p className="text-base font-bold text-[#D4AF37]/80 mt-1">
                  (USD ${(property.price / 250).toLocaleString()})
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Footer Bar */}
        <div className="mt-auto bg-black/80 backdrop-blur-md py-5 text-center z-10 border-t border-white/5">
          <p className="text-white/60 text-[10px] font-black tracking-tight">
            لعمل كرت اعلان مثل هذا حمل تطبيق ايجار الان
          </p>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex gap-4 w-[400px]">
        <button 
          onClick={downloadCard}
          className="flex-1 h-16 bg-white/5 rounded-2xl flex items-center justify-center gap-3 font-black text-lg hover:bg-white/10 transition-all border-2 border-brand-gold/20"
        >
          <Download className="w-6 h-6 text-brand-gold" />
          إنتاج البطاقة
        </button>
        <button 
          onClick={shareCard}
          className="w-16 h-16 bg-white/5 rounded-2xl flex items-center justify-center text-brand-gold hover:bg-brand-gold hover:text-brand-navy transition-all border-2 border-brand-gold/20"
        >
          <Share2 className="w-7 h-7" />
        </button>
      </div>
    </div>
  );
});
