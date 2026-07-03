import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  X, Download, Share2, Copy, Phone, 
  MessageCircle, ChevronLeft, ChevronRight, Eye,
  CheckCircle2, Star, Send, Square, Bath, Home, MapPin, Zap, Play
} from 'lucide-react';
import { Property, useStore, Comment } from '../store/useStore';
import { StoryCard, StoryCardRef } from './StoryCard';

interface PropertyDetailProps {
  property: Property;
  onClose: () => void;
}

export function PropertyDetail({ property, onClose }: PropertyDetailProps) {
  const [isRevealed, setIsRevealed] = useState(false);
  const [newComment, setNewComment] = useState('');
  const [rating, setRating] = useState(5);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const { logoUrl, user, addComment, updateBalance, boostProperty, setStoryOpen } = useStore();
  const storyCardRef = React.useRef<StoryCardRef>(null);

  const nextImage = () => {
    setCurrentImageIndex((prev) => (prev + 1) % property.images.length);
  };

  const prevImage = () => {
    setCurrentImageIndex((prev) => (prev - 1 + property.images.length) % property.images.length);
  };

  const [isDownloading, setIsDownloading] = useState(false);

  const handleDownload = async () => {
    if (storyCardRef.current) {
      useStore.getState().showConfirm({
        title: 'تحميل بطاقة الإعلان',
        message: 'هل تريد تحميل بطاقة الإعلان الاحترافية إلى جهازك لمشاركتها على استوري واتساب؟',
        confirmText: 'تحميل الآن',
        type: 'info',
        onConfirm: async () => {
          setIsDownloading(true);
          try {
            if (storyCardRef.current) {
              await storyCardRef.current.download();
              useStore.getState().addToast('تم بدء التحميل بنجاح!', 'success');
            }
          } catch (err) {
            console.error('Download error:', err);
            useStore.getState().addToast('حدث خطأ أثناء التحميل', 'error');
          } finally {
            setIsDownloading(false);
          }
        }
      });
    }
  };

  const handleBoost = () => {
    const totalBalance = (user?.balance || 0) + useStore.getState().unclaimedMining;
    if (!user || totalBalance < 100) {
      useStore.getState().addToast('رصيدك غير كافٍ لتمييز هذا الإعلان (يحتاج 100 قرش)', 'warning');
      return;
    }
    useStore.getState().showConfirm({
      title: 'تمييز الإعلان',
      message: 'هل تريد صرف 100 قرش لتمييز هذا الإعلان كإعلان ذهبي؟',
      confirmText: 'نعم، قم بالتمييز',
      type: 'info',
      onConfirm: () => {
        boostProperty(property.id);
        useStore.getState().addToast('تم تمييز الإعلان بنجاح! سيظهر الآن بتوهج ملكي.', 'success');
      }
    });
  };
  const handleAddComment = () => {
    if (!newComment.trim() || !user) return;

    const comment: Comment = {
      id: Math.random().toString(),
      propertyId: property.id,
      userId: user.id,
      userName: user.name,
      userAvatar: user.avatar,
      text: newComment,
      rating: rating,
      timestamp: new Date().toISOString()
    };

    addComment(property.id, comment);
    updateBalance(10); // Reward for commenting
    setNewComment('');
    setRating(5);
    useStore.getState().addToast('شكراً لمشاركتك! حصلت على 10 قروش', 'success');
  };

  const handleCopy = () => {
    const text = `${property.title}\nالسعر: ${property.price.toLocaleString()} ${property.currency}\nالموقع: ${property.location.address}\nللتواصل: ${property.ownerPhone}`;
    navigator.clipboard.writeText(text);
    useStore.getState().addToast('تم نسخ التفاصيل بنجاح!', 'success');
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: property.title,
          text: `شاهد هذا العقار على إيجار: ${property.title}`,
          url: window.location.href,
        });
      } catch (err) {
        // Ignore AbortError (user canceled share)
        if (err instanceof Error && err.name !== 'AbortError') {
          console.error('Error sharing:', err);
        }
      }
    } else {
      handleCopy();
    }
  };

  const handleWhatsApp = () => {
    const message = encodeURIComponent(`مرحباً، أنا مهتم بعقارك: ${property.title}`);
    window.open(`https://wa.me/${property.ownerPhone.replace(/\+/g, '')}?text=${message}`, '_blank');
  };

  return (
    <div className="fixed inset-0 z-[5000] bg-brand-navy flex flex-col overflow-hidden">
      {/* Header */}
      <div className="p-6 flex items-center justify-between z-10 bg-brand-navy/80 backdrop-blur-md border-b border-white/5">
        <button 
          onClick={onClose}
          className="flex items-center gap-2 p-2 hover:bg-white/5 rounded-xl transition-all text-white/60 hover:text-white group"
          title="عودة للخلف"
        >
          <ChevronRight className="w-8 h-8 group-hover:-translate-x-1 transition-transform" />
          <span className="text-[10px] font-black uppercase tracking-widest hidden md:block">رجوع</span>
        </button>
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 gold-gradient rounded-lg flex items-center justify-center p-1">
            <img src={logoUrl} className="w-full h-full object-cover scale-125" alt="Logo" />
          </div>
          <span className="font-black text-brand-gold">ايجار</span>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto pb-48 px-6 space-y-8">
        {/* Image Gallery */}
        <div className="relative aspect-[4/3] rounded-[40px] overflow-hidden group shadow-2xl">
          <AnimatePresence mode="wait">
            <motion.img 
              key={currentImageIndex}
              src={property.images?.[currentImageIndex] || 'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?auto=format&fit=crop&w=800&q=80'} 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="w-full h-full object-cover" 
              alt={property.title} 
              onError={(e) => {
                const target = e.target as HTMLImageElement;
                if (!target.src.includes('1564013799919')) {
                  target.src = 'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?auto=format&fit=crop&w=800&q=80';
                }
              }}
            />
          </AnimatePresence>
          
          {/* View Count Badge */}
          <div className="absolute top-6 left-6 bg-black/60 px-4 py-1.5 rounded-full flex items-center gap-2 border border-white/10">
            <span className="text-xs font-black text-white">{property.views}</span>
            <Eye className="w-4 h-4 text-brand-gold" />
          </div>

          {/* Verified Badge */}
          <div className="absolute top-6 right-6 flex flex-col gap-2 items-end">
            <div className="bg-brand-gold/90 px-4 py-1.5 rounded-full flex items-center gap-2 border border-brand-navy/20 shadow-lg">
              <CheckCircle2 className="w-4 h-4 text-brand-navy" />
              <span className="text-[10px] font-black text-brand-navy uppercase tracking-widest">موثق</span>
            </div>
            {property.isGolden && (
              <motion.div 
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="gold-gradient px-4 py-1.5 rounded-full flex items-center gap-2 border border-brand-gold/50 shadow-[0_0_20px_rgba(242,125,38,0.5)]"
              >
                <Star className="w-4 h-4 text-brand-navy fill-current" />
                <span className="text-[10px] font-black text-brand-navy uppercase tracking-widest">ذهبي</span>
              </motion.div>
            )}
          </div>

          {/* Navigation Arrows */}
          {property.images.length > 1 && (
            <>
              <button 
                onClick={(e) => { e.stopPropagation(); prevImage(); }}
                className="absolute left-4 top-1/2 -translate-y-1/2 w-12 h-12 bg-white/10 rounded-full flex items-center justify-center text-white/60 hover:bg-white/20 transition-all border border-white/5"
              >
                <ChevronLeft className="w-7 h-7" />
              </button>
              <button 
                onClick={(e) => { e.stopPropagation(); nextImage(); }}
                className="absolute right-4 top-1/2 -translate-y-1/2 w-12 h-12 bg-white/10 rounded-full flex items-center justify-center text-white/60 hover:bg-white/20 transition-all border border-white/5"
              >
                <ChevronRight className="w-7 h-7" />
              </button>
            </>
          )}
        </div>

        {/* Title & Location */}
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <div className="bg-brand-gold/10 border border-brand-gold/30 px-4 py-1.5 rounded-xl">
              <p className="text-[10px] font-black text-brand-gold uppercase tracking-[0.2em]">عقار ملكي</p>
            </div>
            <div className="bg-white/5 border border-white/10 px-4 py-1.5 rounded-xl">
              <p className="text-[10px] font-black text-white/40 uppercase tracking-[0.2em]">{property.type}</p>
            </div>
          </div>
          
          <div className="space-y-2">
            <h1 className="text-5xl font-black tracking-tighter text-white leading-tight">{property.title}</h1>
            <div className="flex items-center gap-2 text-brand-gold font-bold">
              <MapPin className="w-5 h-5" />
              <span className="text-lg tracking-tight">{property.location.address}</span>
            </div>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-3 gap-4">
          <StatBox icon={<Home className="w-6 h-6" />} label="الغرف" value={property.features.rooms} />
          <StatBox icon={<Bath className="w-6 h-6" />} label="الحمامات" value={property.features.bathrooms} />
          <StatBox icon={<Square className="w-6 h-6" />} label="المساحة" value={`${property.features.area} م²`} />
        </div>

        {/* Action Buttons */}
        <div className="space-y-4">
          <div className="grid grid-cols-4 gap-3">
            <ActionButton icon={<Copy className="w-6 h-6" />} onClick={handleCopy} />
            <ActionButton icon={<Share2 className="w-6 h-6" />} onClick={handleShare} />
            <ActionButton 
              icon={<Play className="w-6 h-6 fill-current" />} 
              onClick={() => setStoryOpen(true, 0, property.id)} 
            />
            <button 
              onClick={handleWhatsApp}
              className="h-16 bg-[#25D366]/10 border border-[#25D366]/30 rounded-2xl flex items-center justify-center text-[#25D366] hover:bg-[#25D366]/20 transition-all"
            >
              <MessageCircle className="w-7 h-7" />
            </button>
          </div>

          <button 
            onClick={handleDownload}
            disabled={isDownloading}
            className="w-full h-16 bg-white/5 border border-white/10 rounded-2xl flex items-center justify-center gap-3 text-brand-gold hover:bg-white/10 transition-all relative overflow-hidden group"
          >
            {isDownloading && (
              <motion.div 
                initial={{ width: 0 }}
                animate={{ width: '100%' }}
                transition={{ duration: 2, ease: "linear" }}
                className="absolute inset-0 bg-brand-gold/10"
              />
            )}
            <div className="flex items-center gap-3 font-black text-lg relative z-10">
              <Download className={`w-6 h-6 ${isDownloading ? 'animate-bounce' : ''}`} />
              <span>{isDownloading ? 'جاري التحميل...' : 'تحميل بطاقة العقار (Download Card)'}</span>
            </div>
          </button>

          {!property.isGolden ? (
            <button 
              onClick={handleBoost}
              className="w-full h-14 bg-brand-gold/10 border border-brand-gold/30 rounded-2xl flex items-center justify-center gap-2 text-brand-gold hover:bg-brand-gold/20 transition-all"
            >
              <Zap className="w-5 h-5 fill-current" />
              <span className="font-black text-sm uppercase tracking-widest">تمييز الإعلان (ذهبي)</span>
            </button>
          ) : (
            <div className="w-full h-14 gold-gradient rounded-2xl flex items-center justify-center gap-2 text-brand-navy shadow-lg">
              <Star className="w-5 h-5 fill-current" />
              <span className="font-black text-sm uppercase tracking-widest">إعلان ذهبي ملكي</span>
            </div>
          )}
        </div>

        {/* Advertiser Info Card */}
        <div className="relative pt-6">
          <div className="bg-brand-navy rounded-[40px] p-8 pt-12 text-center space-y-6 border border-white/5 shadow-2xl">
            <div className="space-y-1">
              <p className="text-[10px] font-black text-brand-gold/40 uppercase tracking-widest">المعلن</p>
              <h3 className="text-3xl font-black text-white tracking-tight">
                {isRevealed ? property.ownerPhone : '96777*******+'}
              </h3>
            </div>
            <div className="flex items-center justify-center gap-3">
              <div className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse" />
              <p className="text-[10px] font-black text-white/40 uppercase tracking-widest">متواجد الآن</p>
            </div>
          </div>

          {/* Profile Badge */}
          <div className="absolute -left-2 top-1/2 -translate-y-1/2">
            <div className="w-16 h-16 gold-gradient border-4 border-brand-navy rounded-full flex items-center justify-center text-brand-navy font-black text-2xl shadow-xl relative">
              {property.ownerPhone.charAt(0)}
              <div className="absolute -top-1 -right-1 w-5 h-5 bg-white rounded-full border-2 border-brand-gold" />
            </div>
          </div>
        </div>

        {/* Description Section */}
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <div className="w-1.5 h-4 bg-brand-gold rounded-full" />
            <h3 className="text-xs font-black text-brand-gold uppercase tracking-widest">الوصف والتفاصيل</h3>
          </div>
          <div className="bg-brand-navy rounded-[32px] p-8 border border-white/5">
            <p className="text-white/70 leading-relaxed font-medium text-lg">
              {property.description || "هذا العقار يتميز بموقع استراتيجي وتصميم عصري يلبي كافة احتياجاتك. يتوفر فيه كافة الخدمات الأساسية من كهرباء ومياه وإنترنت عالي السرعة، بالإضافة إلى قربه من المرافق العامة والخدمات."}
            </p>
          </div>
        </div>

        {/* Ratings & Comments Section */}
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-1 h-6 bg-brand-gold rounded-full" />
              <h4 className="text-xl font-black text-white">التقييمات والتعليقات</h4>
            </div>
            <div className="flex items-center gap-1 bg-brand-gold/10 px-3 py-1 rounded-full border border-brand-gold/20">
              <Star className="w-4 h-4 text-brand-gold fill-current" />
              <span className="text-brand-gold font-black">{property.rating.toFixed(1)}</span>
            </div>
          </div>

          {/* Add Comment Input */}
          <div className="bg-white/5 rounded-[32px] p-6 border border-white/10 space-y-4">
            <div className="flex items-center gap-4">
              <img src={user?.avatar} className="w-12 h-12 rounded-full border-2 border-brand-gold" alt="User" />
              <div className="flex-1">
                <div className="flex gap-1 mb-2">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <button 
                      key={s} 
                      onClick={() => setRating(s)}
                      className="focus:outline-none"
                    >
                      <Star className={`w-5 h-5 ${s <= rating ? 'text-brand-gold fill-current' : 'text-white/20'}`} />
                    </button>
                  ))}
                </div>
                <div className="relative">
                  <input 
                    type="text"
                    value={newComment}
                    onChange={(e) => setNewComment(e.target.value)}
                    placeholder="أضف تعليقاً..."
                    className="w-full bg-white/5 border border-white/10 rounded-2xl py-3 px-4 pr-12 text-white placeholder:text-white/20 focus:outline-none focus:border-brand-gold/50"
                  />
                  <button 
                    onClick={handleAddComment}
                    className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 bg-brand-gold rounded-xl flex items-center justify-center text-brand-navy hover:scale-110 transition-transform"
                  >
                    <Send className="w-4 h-4" />
                  </button>
                </div>
                <p className="text-[10px] text-brand-gold font-bold mt-2">10+ قروش عند إضافة تعليقك</p>
              </div>
            </div>
          </div>

          {/* Comments List */}
          <div className="space-y-4">
            {!property.comments || property.comments.length === 0 ? (
              <p className="text-center text-white/20 py-8 font-bold">لا توجد تعليقات بعد</p>
            ) : (
              property.comments.map((comment) => (
                <div key={comment.id} className="bg-white/5 rounded-[32px] p-6 border border-white/10 flex gap-4">
                  <img src={comment.userAvatar} className="w-12 h-12 rounded-full" alt={comment.userName} />
                  <div className="flex-1 space-y-1">
                    <div className="flex items-center justify-between">
                      <h5 className="font-black text-white">{comment.userName}</h5>
                      <div className="flex gap-0.5">
                        {[1, 2, 3, 4, 5].map((s) => (
                          <Star key={s} className={`w-3 h-3 ${s <= comment.rating ? 'text-brand-gold fill-current' : 'text-white/10'}`} />
                        ))}
                      </div>
                    </div>
                    <p className="text-white/60 text-sm leading-relaxed">{comment.text}</p>
                    <p className="text-[10px] text-white/20 font-bold uppercase tracking-wider">
                      {new Date(comment.timestamp).toLocaleDateString('ar-YE')}
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Hidden StoryCard for direct download */}
      <div 
        className="fixed pointer-events-none" 
        style={{ 
          left: '-9999px', 
          top: '0', 
          width: '400px', 
          height: '711px', 
          zIndex: '-1000',
          visibility: 'visible'
        }}
      >
        <StoryCard ref={storyCardRef} property={property} />
      </div>

      {/* Bottom Fixed Bar */}
      <div className="absolute bottom-0 inset-x-0 p-6 z-[6000] bg-brand-navy border-t border-white/10">
        <div className="flex items-center justify-between gap-6">
          <div className="space-y-1">
            <p className="text-[10px] font-black text-white/40 uppercase tracking-[0.2em]">سعر الإيجار</p>
            <div className="flex items-baseline gap-1.5">
              <span className="text-brand-gold font-black text-sm">ر.ي</span>
              <h3 className="text-3xl font-black text-white tracking-tighter">{property.price.toLocaleString()}</h3>
            </div>
          </div>
          <button 
            onClick={() => {
              if (isRevealed) {
                window.open(`tel:${property.ownerPhone}`);
              } else {
                setIsRevealed(true);
              }
            }}
            className="flex-1 h-16 gold-gradient rounded-[24px] flex items-center justify-center gap-3 text-brand-navy font-black text-xl shadow-2xl shadow-brand-gold/20 hover:scale-[1.02] active:scale-95 transition-all"
          >
            <Phone className="w-6 h-6 fill-current" />
            {isRevealed ? property.ownerPhone : 'كشف الرقم'}
          </button>
        </div>
      </div>
    </div>
  );
}

function StatBox({ icon, label, value }: { icon: any, label: string, value: string | number }) {
  return (
    <div className="bg-white/5 rounded-[32px] p-5 border border-white/5 text-center space-y-2 group hover:border-brand-gold/30 transition-all">
      <div className="text-brand-gold group-hover:scale-110 transition-transform">{icon}</div>
      <div>
        <p className="text-[10px] font-black text-white/40 uppercase tracking-widest">{label}</p>
        <p className="text-xl font-black text-white">{value}</p>
      </div>
    </div>
  );
}

function ActionButton({ icon, onClick, disabled, isLoading }: { icon: any, onClick: () => void, disabled?: boolean, isLoading?: boolean }) {
  return (
    <button 
      onClick={onClick}
      disabled={disabled}
      className={`h-16 bg-white/5 rounded-2xl flex items-center justify-center transition-all border border-white/5 ${
        disabled ? 'opacity-50 cursor-not-allowed' : 'text-white/60 hover:text-brand-gold hover:bg-white/10'
      }`}
    >
      {isLoading ? (
        <div className="w-6 h-6 border-2 border-brand-gold border-t-transparent rounded-full animate-spin" />
      ) : (
        icon
      )}
    </button>
  );
}
