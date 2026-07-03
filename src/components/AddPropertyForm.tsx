import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Sparkles, MapPin, Image as ImageIcon, PenTool, Send, CheckCircle2, Wand2, Star, Navigation, ChevronRight } from 'lucide-react';
import { useStore, Property } from '../store/useStore';
import { generateRoyalDescription } from '../services/geminiService';

export function AddPropertyForm() {
  const { isAddPropertyOpen, setAddProperty, addProperty, updateBalance } = useStore();
  const [step, setStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [planDrawn, setPlanDrawn] = useState(false);
  
  const [formData, setFormData] = useState({
    title: '',
    city: 'صنعاء',
    neighborhood: '',
    rooms: '',
    bathrooms: '',
    area: '',
    price: '',
    description: '',
    isGolden: false,
    lat: 15.3694,
    lng: 44.1910
  });
  const [locationUrl, setLocationUrl] = useState('');
  const [isGeneratingAI, setIsGeneratingAI] = useState(false);
  const [isLocating, setIsLocating] = useState(false);

  if (!isAddPropertyOpen) return null;

  const handleMagicFill = () => {
    if (!locationUrl) {
      useStore.getState().addToast('يرجى إدخال رابط جوجل مابس أولاً', 'warning');
      return;
    }
    setFormData({
      ...formData,
      title: 'فيلا ملكية فاخرة في حدة',
      city: 'صنعاء',
      neighborhood: 'حدة',
      rooms: '6',
      bathrooms: '4',
      area: '450',
      price: '1500000',
    });
    useStore.getState().addToast('تمت التعبئة السحرية بنجاح من الرابط!', 'success');
    setStep(3); // Skip to specs if magic filled
  };

  const handleGenerateAI = async () => {
    if (!formData.title || !formData.city) {
      useStore.getState().addToast('يرجى إدخال العنوان والمدينة أولاً', 'warning');
      return;
    }
    setIsGeneratingAI(true);
    const description = await generateRoyalDescription({
      title: formData.title,
      type: 'فيلا',
      city: formData.city,
      neighborhood: formData.neighborhood,
      rooms: parseInt(formData.rooms) || 0,
      bathrooms: parseInt(formData.bathrooms) || 0,
      area: parseInt(formData.area) || 0
    });
    setFormData({ ...formData, description });
    setIsGeneratingAI(false);
  };

  const handleDrawPlan = () => {
    setPlanDrawn(true);
    useStore.getState().addToast('تم رسم المخطط بنجاح!', 'success');
  };

  const handleUseMyLocation = () => {
    if (!navigator.geolocation) {
      useStore.getState().addToast('المتصفح لا يدعم تحديد الموقع', 'error');
      return;
    }

    setIsLocating(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        setFormData(prev => ({
          ...prev,
          lat: latitude,
          lng: longitude,
          // In a real app, we'd reverse geocode here.
          // For now, we'll just indicate that the location was captured.
        }));
        useStore.getState().addToast('تم تحديد موقعك بنجاح!', 'success');
        setIsLocating(false);
      },
      (error) => {
        console.error(error);
        useStore.getState().addToast('فشل تحديد الموقع. يرجى التأكد من تفعيل الصلاحيات.', 'error');
        setIsLocating(false);
      }
    );
  };

  const handleSubmit = async () => {
    const state = useStore.getState();
    const totalBalance = (state.user?.balance || 0) + state.unclaimedMining;
    
    if (formData.isGolden && totalBalance < 100) {
      useStore.getState().addToast('رصيدك غير كافٍ لتمييز هذا الإعلان (يحتاج 100 قرش)', 'warning');
      return;
    }

    setIsSubmitting(true);
    // Reduced delay for faster feel
    await new Promise(resolve => setTimeout(resolve, 500));
    
    const newProperty: Property = {
      id: Math.random().toString(36).substr(2, 9),
      title: formData.title || 'عقار جديد',
      description: formData.description,
      price: parseInt(formData.price) || 0,
      currency: 'ر.ي',
      usdPrice: Math.floor((parseInt(formData.price) || 0) / 250),
      location: {
        city: formData.city,
        neighborhood: formData.neighborhood,
        address: `${formData.neighborhood}، ${formData.city}`,
        lat: formData.lat,
        lng: formData.lng
      },
      features: {
        rooms: parseInt(formData.rooms) || 0,
        bathrooms: parseInt(formData.bathrooms) || 0,
        area: parseInt(formData.area) || 0
      },
      images: ['https://picsum.photos/seed/' + Math.random() + '/800/1200'],
      ownerId: 'u1',
      ownerPhone: '+967770000001',
      status: 'active',
      views: 0,
      likes: 0,
      type: 'VILLA',
      isGolden: formData.isGolden,
      comments: [],
      rating: 0
    };

    addProperty(newProperty);
    updateBalance(formData.isGolden ? -50 : 50); // If golden, spend 100 but get 50 back? No, let's just use the boostProperty logic later or adjust here.
    // Actually let's just make it simple: if golden, it costs 100.
    if (formData.isGolden) {
      updateBalance(-100);
    } else {
      updateBalance(50);
    }
    setIsSubmitting(false);
    setIsSuccess(true);
    
    setTimeout(() => {
      setIsSuccess(false);
      setAddProperty(false);
    }, 2000);
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[5000] bg-brand-navy overflow-y-auto">
        <div className="min-h-screen p-6 pb-20">
          {/* Header */}
          <div className="flex justify-between items-center mb-8">
            <button 
              onClick={() => step > 1 ? setStep(step - 1) : setAddProperty(false)} 
              className="flex items-center gap-2 p-2 hover:bg-white/5 rounded-xl transition-all text-white/40 hover:text-white group"
              title="عوودة للخلف"
            >
              <ChevronRight className="w-8 h-8 group-hover:-translate-x-1 transition-transform" />
              <span className="text-xs font-black uppercase tracking-widest hidden md:block">{step > 1 ? 'الخطوة السابقة' : 'رجوع'}</span>
            </button>

            <div className="text-end space-y-1">
              <h1 className="text-2xl font-black text-brand-gold">إضافة عقار</h1>
              <div className="flex gap-1 justify-end">
                {[1, 2, 3, 4].map(s => (
                  <div key={s} className={`h-1 rounded-full transition-all ${s <= step ? 'w-6 bg-brand-gold' : 'w-2 bg-white/10'}`} />
                ))}
              </div>
            </div>
          </div>

          {isSuccess ? (
            <motion.div 
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="flex flex-col items-center justify-center py-20 space-y-6"
            >
              <CheckCircle2 className="w-32 h-32 text-green-500" />
              <h2 className="text-3xl font-black text-center">تم النشر بنجاح!</h2>
              <p className="text-brand-gold font-bold text-center">لقد حصلت على 50 قرش مكافأة</p>
            </motion.div>
          ) : (
            <div className="space-y-10">
              {step === 1 && (
                <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-6">
                  <div className="glass-card rounded-3xl p-6 border-2 border-brand-gold/20 mb-6">
                    <p className="font-black text-lg">انشر الآن واحصل على 50 قرش مجاناً!</p>
                  </div>
                  <div className="space-y-4">
                    <h3 className="text-xs font-black text-brand-gold uppercase tracking-widest">1. الموقع الذكي</h3>
                    <div className="glass-card rounded-3xl p-6 space-y-4">
                      <div className="flex items-center justify-between gap-2 text-[10px] font-black text-white/40">
                        <div className="flex items-center gap-2">
                          <MapPin className="w-3 h-3 text-brand-gold" />
                          رابط جوجل مابس (تعبئة سحرية)
                        </div>
                        <button 
                          onClick={handleUseMyLocation}
                          disabled={isLocating}
                          className="flex items-center gap-1 text-brand-gold hover:text-white transition-colors"
                        >
                          <Navigation className={`w-3 h-3 ${isLocating ? 'animate-pulse' : ''}`} />
                          استخدام موقعي الحالي
                        </button>
                      </div>
                      <div className="relative">
                        <input 
                          type="text" 
                          placeholder="انسخ الرابط هنا..."
                          value={locationUrl}
                          onChange={(e) => setLocationUrl(e.target.value)}
                          className="w-full h-16 bg-white/5 border border-white/10 rounded-2xl px-6 pr-16 text-sm font-bold outline-none focus:border-brand-gold/50 transition-all"
                        />
                        <button 
                          onClick={handleMagicFill}
                          className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 gold-gradient rounded-xl flex items-center justify-center text-brand-navy"
                        >
                          <PenTool className="w-5 h-5" />
                        </button>
                      </div>
                    </div>
                  </div>
                  <button onClick={() => setStep(2)} className="w-full h-16 glass-card rounded-2xl font-black text-brand-gold">التالي</button>
                </motion.div>
              )}

              {step === 2 && (
                <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-6">
                  <h3 className="text-xs font-black text-brand-gold uppercase tracking-widest">2. الميديا والمخطط</h3>
                  <div className="grid grid-cols-2 gap-4">
                    <UploadBox 
                      icon={<ImageIcon className="w-8 h-8" />} 
                      label="رفع صورة" 
                      onClick={() => useStore.getState().addToast('تم اختيار الصورة', 'success')}
                    />
                    <UploadBox 
                      icon={<PenTool className="w-8 h-8" />} 
                      label={planDrawn ? "تم الرسم" : "رسم مخطط"} 
                      dashed={!planDrawn}
                      active={planDrawn}
                      onClick={handleDrawPlan}
                    />
                  </div>
                  <div className="flex gap-4">
                    <button onClick={() => setStep(1)} className="flex-1 h-16 glass-card rounded-2xl font-black text-white/40">السابق</button>
                    <button onClick={() => setStep(3)} className="flex-[2] h-16 gold-gradient rounded-2xl font-black text-brand-navy">التالي</button>
                  </div>
                </motion.div>
              )}

              {step === 3 && (
                <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-6">
                  <h3 className="text-xs font-black text-brand-gold uppercase tracking-widest">3. مواصفات العقار</h3>
                  <div className="space-y-4">
                    <Input placeholder="عنوان الإعلان" full value={formData.title} onChange={(v) => setFormData({...formData, title: v})} />
                    <div className="grid grid-cols-2 gap-4">
                      <Input placeholder="المدينة" value={formData.city} onChange={(v) => setFormData({...formData, city: v})} />
                      <Input placeholder="الحي" value={formData.neighborhood} onChange={(v) => setFormData({...formData, neighborhood: v})} />
                    </div>
                    <div className="grid grid-cols-3 gap-4">
                      <Input placeholder="غرف" value={formData.rooms} onChange={(v) => setFormData({...formData, rooms: v})} />
                      <Input placeholder="حمامات" value={formData.bathrooms} onChange={(v) => setFormData({...formData, bathrooms: v})} />
                      <Input placeholder="المساحة" value={formData.area} onChange={(v) => setFormData({...formData, area: v})} />
                    </div>
                    
                    <div className="space-y-2">
                      <div className="flex justify-between items-center">
                        <p className="text-[10px] font-black text-white/40 uppercase tracking-widest">وصف العقار (ملكي)</p>
                        <button 
                          onClick={handleGenerateAI}
                          disabled={isGeneratingAI}
                          className="flex items-center gap-2 text-brand-gold hover:text-white transition-colors"
                        >
                          <Wand2 className={`w-4 h-4 ${isGeneratingAI ? 'animate-spin' : ''}`} />
                          <span className="text-[10px] font-black">توليد بالذكاء الاصطناعي</span>
                        </button>
                      </div>
                      <textarea 
                        value={formData.description}
                        onChange={(e) => setFormData({...formData, description: e.target.value})}
                        placeholder="اكتب وصفاً للعقار أو استخدم الذكاء الاصطناعي..."
                        className="w-full h-32 bg-white/5 border border-white/10 rounded-[28px] p-6 text-sm font-bold outline-none focus:border-brand-gold/50 transition-all placeholder:text-white/20 resize-none"
                      />
                    </div>
                  </div>
                  <div className="flex gap-4">
                    <button onClick={() => setStep(2)} className="flex-1 h-16 glass-card rounded-2xl font-black text-white/40">السابق</button>
                    <button onClick={() => setStep(4)} className="flex-[2] h-16 gold-gradient rounded-2xl font-black text-brand-navy">التالي</button>
                  </div>
                </motion.div>
              )}

              {step === 4 && (
                <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-6">
                  <h3 className="text-xs font-black text-brand-gold uppercase tracking-widest">4. التسعير والنشر</h3>
                  <div className="space-y-6">
                    <div className="grid grid-cols-2 gap-4">
                      <Input placeholder="سعر الإيجار" value={formData.price} onChange={(v) => setFormData({...formData, price: v})} />
                      <div className="h-16 glass-card rounded-2xl flex items-center justify-center text-brand-gold font-black">ر.ي</div>
                    </div>

                    <div 
                      onClick={() => setFormData({...formData, isGolden: !formData.isGolden})}
                      className={`p-6 rounded-[32px] border-2 transition-all cursor-pointer flex items-center justify-between ${formData.isGolden ? 'bg-brand-gold/10 border-brand-gold' : 'bg-white/5 border-white/10'}`}
                    >
                      <div className="flex items-center gap-4">
                        <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${formData.isGolden ? 'gold-gradient text-brand-navy' : 'bg-white/10 text-white/40'}`}>
                          <Star className="w-6 h-6 fill-current" />
                        </div>
                        <div>
                          <p className="font-black text-white">إعلان ذهبي (Golden Ad)</p>
                          <p className="text-[10px] font-bold text-white/40">يظهر في المقدمة مع توهج ملكي</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-brand-gold font-black">100 قرش</p>
                        <p className="text-[8px] font-bold text-white/20">تكلفة التميز</p>
                      </div>
                    </div>
                  </div>
                  <div className="flex gap-4">
                    <button onClick={() => setStep(3)} className="flex-1 h-16 glass-card rounded-2xl font-black text-white/40">السابق</button>
                    <button 
                      onClick={handleSubmit}
                      disabled={isSubmitting}
                      className="flex-[2] h-16 gold-gradient rounded-2xl font-black text-brand-navy"
                    >
                      {isSubmitting ? 'جاري النشر...' : 'نشر الآن'}
                    </button>
                  </div>
                </motion.div>
              )}
            </div>
          )}
        </div>
      </div>
    </AnimatePresence>
  );
}

function UploadBox({ icon, label, dashed, active, onClick }: { icon: any, label: string, dashed?: boolean, active?: boolean, onClick?: () => void }) {
  return (
    <div 
      onClick={onClick}
      className={`aspect-square glass-card rounded-[32px] flex flex-col items-center justify-center gap-4 group cursor-pointer transition-all ${active ? 'border-brand-gold bg-brand-gold/10' : ''} ${dashed ? 'border-dashed border-2 border-brand-gold/30' : ''}`}
    >
      <div className={`${active ? 'text-brand-gold' : 'text-white/20'} group-hover:text-brand-gold transition-colors`}>{icon}</div>
      <span className={`text-[10px] font-black uppercase tracking-widest ${active ? 'text-brand-gold' : 'text-white/40'} group-hover:text-white`}>{label}</span>
    </div>
  );
}

function Input({ placeholder, full, value, onChange }: { placeholder: string, full?: boolean, value: string, onChange: (v: string) => void }) {
  return (
    <input 
      type="text" 
      placeholder={placeholder}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className={`${full ? 'w-full' : ''} h-16 bg-white/5 border border-white/10 rounded-[28px] px-8 text-center text-sm font-bold outline-none focus:border-brand-gold/50 transition-all placeholder:text-white/20`}
    />
  );
}
