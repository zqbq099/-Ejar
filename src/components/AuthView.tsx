import React, { useState } from 'react';
import { motion } from 'motion/react';
import { useStore } from '../store/useStore';
import { ArrowLeft, Crown } from 'lucide-react';

export function AuthView() {
  const { login, loginWithGoogle, loginWithFacebook, logoUrl } = useStore();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim()) {
      alert('يرجى إدخال الاسم ورقم الهاتف للمتابعة');
      return;
    }
    setIsLoading(true);
    
    // Simulate a brief loading state for a premium feel
    setTimeout(() => {
      login(name, phone);
      setIsLoading(false);
    }, 1200);
  };

  return (
    <div className="min-h-screen bg-brand-navy flex flex-col items-center justify-center p-6 relative overflow-hidden" dir="rtl">
      {/* Background Ambient Effects */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-[20%] -right-[10%] w-[500px] h-[500px] bg-brand-gold/10 blur-[120px] rounded-full" />
        <div className="absolute -bottom-[20%] -left-[10%] w-[500px] h-[500px] bg-brand-gold/10 blur-[120px] rounded-full" />
      </div>

      <motion.div 
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: "easeOut" }}
        className="w-full max-w-md relative z-10 space-y-10"
      >
        {/* Header / Logo */}
        <div className="text-center space-y-6">
          <motion.div 
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.2, duration: 0.5 }}
            className="w-28 h-28 gold-gradient rounded-[32px] mx-auto flex items-center justify-center shadow-2xl shadow-brand-gold/20 p-3 relative"
          >
            <div className="absolute inset-0 bg-brand-navy/10 rounded-[32px] m-1" />
            <img src={logoUrl} alt="Ejar" className="w-full h-full object-contain scale-125 relative z-10" />
          </motion.div>
          <div className="space-y-2">
            <h1 className="text-4xl font-black text-white tracking-tighter">إيجار الفخامة</h1>
            <p className="text-brand-gold font-bold text-xs uppercase tracking-[0.2em]">بوابتك للعقارات الملكية</p>
          </div>
        </div>

        {/* Login Form */}
        <form onSubmit={handleLogin} className="bg-white/5 p-8 rounded-[40px] border border-white/10 shadow-2xl space-y-6 backdrop-blur-xl">
          <div className="space-y-5">
            <div className="space-y-2">
              <label className="text-[10px] font-black text-white/40 uppercase tracking-widest px-2">الاسم الكريم</label>
              <input 
                type="text" 
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="أدخل اسمك..."
                className="w-full h-16 bg-brand-navy/50 border border-white/10 rounded-2xl px-6 text-white placeholder:text-white/20 focus:border-brand-gold/50 focus:outline-none transition-all font-bold"
              />
            </div>
            
            <div className="space-y-2">
              <label className="text-[10px] font-black text-white/40 uppercase tracking-widest px-2">رقم الهاتف</label>
              <input 
                type="tel" 
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="77X XXX XXX"
                className="w-full h-16 bg-brand-navy/50 border border-white/10 rounded-2xl px-6 text-white placeholder:text-white/20 focus:border-brand-gold/50 focus:outline-none transition-all font-bold text-left"
                dir="ltr"
              />
            </div>
          </div>

          <button 
            type="submit"
            disabled={isLoading}
            className="w-full h-14 bg-white/10 rounded-2xl flex items-center justify-center gap-3 text-white font-bold hover:bg-white/20 active:scale-95 transition-all relative overflow-hidden group"
          >
            {isLoading ? (
              <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              <>
                دخول سريع (زائر)
                <ArrowLeft className="w-4 h-4" />
              </>
            )}
          </button>

          <div className="relative flex items-center py-2">
            <div className="flex-grow border-t border-white/10"></div>
            <span className="flex-shrink-0 mx-4 text-white/40 text-xs font-bold">أو الدخول عبر</span>
            <div className="flex-grow border-t border-white/10"></div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={loginWithGoogle}
              className="h-12 bg-white rounded-xl flex items-center justify-center gap-2 text-gray-900 font-bold hover:bg-gray-100 transition-all"
            >
              <svg className="w-5 h-5" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
              </svg>
              Google
            </button>
            
            <button
              type="button"
              onClick={loginWithFacebook}
              className="h-12 bg-[#1877F2] rounded-xl flex items-center justify-center gap-2 text-white font-bold hover:bg-[#166FE5] transition-all"
            >
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.469h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.469h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
              </svg>
              Facebook
            </button>
          </div>

          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => alert('التسجيل عبر واتساب يتطلب ربط مع API مخصص (Custom Auth) وسيتم توفيره قريباً')}
              className="h-10 bg-[#25D366]/20 text-[#25D366] border border-[#25D366]/30 rounded-lg flex items-center justify-center gap-1 font-bold text-xs hover:bg-[#25D366]/30 transition-all"
            >
              WhatsApp
            </button>
            <button
              type="button"
              onClick={() => alert('التسجيل عبر تيليجرام يتطلب إعداد Telegram Bot و Custom Auth وسيتم توفيره قريباً')}
              className="h-10 bg-[#0088cc]/20 text-[#0088cc] border border-[#0088cc]/30 rounded-lg flex items-center justify-center gap-1 font-bold text-xs hover:bg-[#0088cc]/30 transition-all"
            >
              Telegram
            </button>
            <button
              type="button"
              onClick={() => alert('التسجيل عبر تيك توك يتطلب إعداد TikTok Developer API وسيتم توفيره قريباً')}
              className="h-10 bg-white/10 text-white border border-white/20 rounded-lg flex items-center justify-center gap-1 font-bold text-xs hover:bg-white/20 transition-all"
            >
              TikTok
            </button>
          </div>

          <div className="pt-4 border-t border-white/5 text-center">
            <p className="text-[10px] font-bold text-white/30 leading-relaxed">
              بتسجيل الدخول، أنت توافق على <span className="text-brand-gold cursor-pointer">الشروط والأحكام</span> و <span className="text-brand-gold cursor-pointer">سياسة الخصوصية</span>
            </p>
          </div>
        </form>
      </motion.div>
    </div>
  );
}
