import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Wallet, Plus, ArrowUpRight, ArrowDownLeft, Moon, Sun,
  Settings, User as UserIcon, Share2, Globe, Crown, ShieldCheck, ChevronRight,
  X, Sparkles, TrendingUp, Calendar, Heart, XCircle
} from 'lucide-react';
import { useStore } from '../store/useStore';

export function ProfileView() {
  const { user, setActiveTab, activeTab, properties, favorites, updateBalance, coinLogoUrl, unclaimedMining, theme, toggleTheme } = useStore();
  const [activeSubTab, setActiveSubTab] = useState<'general' | 'performance' | 'wallet' | 'ads' | 'notifications' | 'favorites'>('wallet');
  const [showRecharge, setShowRecharge] = useState(false);

  const rechargePackages = [
    { id: 1, coins: 100, price: 10, bonus: 0 },
    { id: 2, coins: 500, price: 45, bonus: 50 },
    { id: 3, coins: 1000, price: 80, bonus: 200 },
  ];

  const handleRecharge = (pkg: typeof rechargePackages[0]) => {
    updateBalance(pkg.coins + pkg.bonus);
    setShowRecharge(false);
    useStore.getState().addToast(`تم شحن ${pkg.coins + pkg.bonus} قرش بنجاح!`, 'success');
  };

  // Sync with global activeTab
  React.useEffect(() => {
    if (activeTab === 'favorites') setActiveSubTab('favorites');
    if (activeTab === 'mining') setActiveSubTab('wallet');
    if (activeTab === 'my-ads') setActiveSubTab('ads');
  }, [activeTab]);

  return (
    <div className="min-h-screen bg-brand-navy pb-32 transition-colors duration-300">
      {/* Back Button & Theme Toggle */}
      <div className="px-6 pt-8 flex items-center justify-between">
        <button 
          onClick={() => setActiveTab('feed')}
          className="flex items-center gap-2 text-brand-gold font-black uppercase tracking-[0.2em] text-[10px] hover:bg-brand-glass p-2 rounded-xl transition-all"
        >
          <ChevronRight className="w-4 h-4" />
          العودة للرئيسية
        </button>

        <button 
          onClick={toggleTheme}
          className={`p-3 rounded-2xl flex items-center gap-2 transition-all border shadow-lg ${theme === 'dark' ? 'bg-white/5 border-white/10 text-brand-gold' : 'bg-white border-slate-200 text-slate-800'}`}
        >
          {theme === 'dark' ? <Moon className="w-5 h-5 fill-current" /> : <Sun className="w-5 h-5" />}
          <span className="text-[10px] font-black uppercase tracking-widest">{theme === 'dark' ? 'الوضع الليلي' : 'الوضع النهاري'}</span>
        </button>
      </div>

      {/* Header Profile Card */}
      <div className="p-6 pt-12">
        <div className={`rounded-[40px] p-8 border-2 relative overflow-hidden shadow-2xl transition-all duration-300 ${theme === 'dark' ? 'bg-brand-navy border-brand-gold/20 shadow-brand-gold/5' : 'bg-white border-slate-200 shadow-slate-200'}`}>
          <div className="absolute top-0 right-0 w-64 h-64 bg-brand-gold/10 blur-[100px] -translate-y-1/2 translate-x-1/2" />
          
          <div className="flex items-start justify-between mb-8 relative z-10 text-text-main">
            <div className="space-y-4">
              <div className="bg-brand-gold/10 border border-brand-gold/30 px-4 py-1.5 rounded-xl inline-block">
                <p className="text-[10px] font-black text-brand-gold uppercase tracking-[0.2em]">{user?.rank || 'ساعي دولي'}</p>
              </div>
              <div className="space-y-1">
                <h2 className="text-5xl font-black tracking-tighter">{user?.name}</h2>
                <p className="text-sm font-bold opacity-40 tracking-wider">{user?.phone}</p>
              </div>
            </div>
            <div className="w-20 h-20 gold-gradient rounded-3xl flex items-center justify-center text-brand-navy shadow-xl shadow-brand-gold/20">
              <Crown className="w-12 h-12" />
            </div>
          </div>

          <div className="flex items-center gap-6 relative z-10">
            <div className="relative group">
              <div className="absolute -inset-1 gold-gradient rounded-[36px] blur opacity-30 group-hover:opacity-100 transition duration-1000 group-hover:duration-200"></div>
              <img src={user?.avatar} className="relative w-28 h-28 rounded-[32px] border-4 border-brand-navy object-cover shadow-2xl" />
              <div className="absolute -bottom-2 -right-2 w-12 h-12 gold-gradient rounded-2xl flex items-center justify-center text-brand-navy border-4 border-brand-navy shadow-lg">
                <ShieldCheck className="w-7 h-7" />
              </div>
            </div>
            
            <div className="flex-1 grid grid-cols-2 gap-3">
              <button 
                onClick={() => {
                  navigator.clipboard.writeText('https://ejar.app/invite/' + user?.id);
                  useStore.getState().addToast('تم نسخ رابط الدعوة الخاص بك بنجاح!', 'success');
                }}
                className="h-16 bg-white/5 rounded-2xl flex flex-col items-center justify-center gap-1 hover:bg-white/10 transition-all border border-white/5"
              >
                <Plus className="w-5 h-5 text-brand-gold" />
                <span className="text-[10px] font-black uppercase tracking-widest">دعوة مستخدمين</span>
              </button>
              <button 
                onClick={() => useStore.getState().addToast('تم إرسال طلب توثيق الهوية بنجاح. سنقوم بمراجعة طلبك قريباً.', 'success')}
                className="h-16 bg-white/5 rounded-2xl flex flex-col items-center justify-center gap-1 hover:bg-white/10 transition-all border border-white/5"
              >
                <Globe className="w-5 h-5 text-brand-gold" />
                <span className="text-[10px] font-black uppercase tracking-widest">الهوية الرقمية</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="px-6 mb-8">
        <div className="bg-white/5 rounded-2xl p-1 flex items-center justify-between overflow-x-auto hide-scrollbar border border-white/5">
          <TabButton active={activeSubTab === 'notifications'} label="التنبيهات" onClick={() => setActiveSubTab('notifications')} />
          <TabButton active={activeSubTab === 'performance'} label="الأداء" onClick={() => setActiveSubTab('performance')} />
          <TabButton active={activeSubTab === 'wallet'} label="المحفظة" onClick={() => setActiveSubTab('wallet')} />
          <TabButton active={activeSubTab === 'favorites'} label="المفضلة" onClick={() => setActiveSubTab('favorites')} />
          <TabButton active={activeSubTab === 'ads'} label="إعلاناتي" onClick={() => setActiveSubTab('ads')} />
          <TabButton active={activeSubTab === 'general'} label="عام" onClick={() => setActiveSubTab('general')} />
        </div>
      </div>

      {/* Wallet Content */}
      {activeSubTab === 'wallet' && (
        <div className="px-6 space-y-8">
          <div className="bg-brand-navy rounded-[40px] p-10 text-center space-y-6 relative overflow-hidden border-2 border-brand-gold/20">
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-brand-gold/5 blur-[100px] rounded-full" />
            
            <div className="w-24 h-24 gold-gradient rounded-[32px] flex items-center justify-center mx-auto shadow-2xl shadow-brand-gold/30 overflow-hidden border-4 border-brand-navy relative z-10">
              <img src={coinLogoUrl} className="w-full h-full object-cover" alt="Qirsh" />
            </div>
            
            <div className="space-y-1 relative z-10">
              <p className="text-[10px] font-black text-brand-gold uppercase tracking-[0.3em] mb-2">الرصيد الحالي</p>
              <div className="flex items-center justify-center gap-3">
                <h3 className="text-7xl font-black tracking-tighter text-white">{((user?.balance || 0) + unclaimedMining).toLocaleString(undefined, { minimumFractionDigits: 5, maximumFractionDigits: 5 })}</h3>
                <div className="w-8 h-8 rounded-full overflow-hidden border border-brand-gold/30">
                  <img src={coinLogoUrl} className="w-full h-full object-cover" alt="Qirsh" />
                </div>
              </div>
            </div>

            <button 
              onClick={() => setShowRecharge(true)}
              className="w-full h-20 gold-gradient rounded-[32px] text-brand-navy font-black text-2xl shadow-2xl shadow-brand-gold/20 hover:scale-[1.02] active:scale-95 transition-all relative z-10"
            >
              شحن الرصيد
            </button>
          </div>

          {/* Transaction History */}
          <div className="space-y-4">
            <div className="flex items-center gap-2 px-4">
              <div className="w-1.5 h-4 bg-brand-gold rounded-full" />
              <h4 className="text-xs font-black text-brand-gold uppercase tracking-widest">سجل العمليات</h4>
            </div>
            
            <div className="space-y-3">
              {user?.transactions?.map((t, index) => (
                <div key={t.id} className={`rounded-[32px] p-6 flex items-center justify-between group hover:border-brand-gold/30 transition-all border border-white/5 ${index % 2 === 0 ? 'bg-white/5' : 'bg-transparent'}`}>
                  <div className="flex items-center gap-5">
                    <div className={`w-14 h-14 rounded-2xl flex items-center justify-center ${t.type === 'in' ? 'bg-green-500/10 text-green-500' : 'bg-red-500/10 text-red-500'}`}>
                      {t.type === 'in' ? <ArrowDownLeft className="w-7 h-7" /> : <ArrowUpRight className="w-7 h-7" />}
                    </div>
                    <div className="space-y-1">
                      <p className="font-black text-lg text-white">{t.title}</p>
                      <p className="text-[10px] font-bold text-white/20 uppercase tracking-wider">{t.timestamp}</p>
                    </div>
                  </div>
                  <div className={`text-xl font-black flex items-center gap-2 ${t.type === 'in' ? 'text-green-500' : 'text-red-500'}`}>
                    {t.amount > 0 ? `+${t.amount}` : t.amount} 
                    <div className="w-5 h-5 rounded-full overflow-hidden border border-white/10">
                      <img src={coinLogoUrl} className="w-full h-full object-cover" alt="Qirsh" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Notifications Content */}
      {activeSubTab === 'notifications' && (
        <div className="px-6 space-y-4">
          {user?.notifications?.map((n, index) => (
            <div key={n.id} className={`rounded-3xl p-6 flex items-start gap-4 border border-white/5 ${index % 2 === 0 ? 'bg-white/5' : 'bg-transparent'}`}>
              <div className="w-12 h-12 gold-gradient rounded-2xl flex items-center justify-center text-brand-navy">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <div className="space-y-1 flex-1">
                <h4 className="font-black text-lg">{n.title}</h4>
                <p className="text-sm text-white/60 leading-relaxed">{n.message}</p>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Performance Content */}
      {activeSubTab === 'performance' && (
        <div className="px-6 space-y-6">
          <div className="grid grid-cols-2 gap-4">
            <StatCard 
              label="إجمالي المشاهدات" 
              value="12.4K" 
              icon={<Globe className="w-5 h-5" />} 
            />
            <StatCard 
              label="إجمالي الإعجابات" 
              value="450" 
              icon={<Heart className="w-5 h-5" />} 
            />
          </div>

          {/* Weekly Growth Chart */}
          <div className="bg-brand-navy rounded-[40px] p-8 border-2 border-brand-gold/10 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-brand-gold/5 blur-[60px]" />
            
            <div className="flex items-center justify-between mb-10 relative z-10">
              <div className="space-y-1">
                <h4 className="text-2xl font-black text-white">النمو الأسبوعي</h4>
                <p className="text-[10px] font-bold text-white/20 uppercase tracking-[0.2em]">إحصائيات التفاعل</p>
              </div>
              <div className="bg-green-500/10 border border-green-500/20 text-green-500 px-4 py-1.5 rounded-xl text-[10px] font-black flex items-center gap-1.5">
                <TrendingUp className="w-3 h-3" />
                +14.2%
              </div>
            </div>

            <div className="flex items-end justify-between h-56 gap-3 px-2 relative z-10">
              {[40, 70, 45, 90, 65, 80, 55].map((height, i) => (
                <div key={i} className="flex-1 flex flex-col items-center gap-4 group">
                  <div className="w-full relative flex flex-col items-center justify-end h-full">
                    <motion.div 
                      initial={{ height: 0 }}
                      animate={{ height: `${height}%` }}
                      className={`w-full rounded-2xl transition-all duration-500 ${i === 3 ? 'gold-gradient shadow-lg shadow-brand-gold/20' : 'bg-white/5 group-hover:bg-white/10'}`}
                    />
                    {i === 3 && (
                      <div className="absolute -top-12 left-1/2 -translate-x-1/2 bg-brand-gold text-brand-navy px-3 py-1.5 rounded-xl text-[10px] font-black whitespace-nowrap shadow-xl">
                        590 views
                      </div>
                    )}
                  </div>
                  <span className={`text-[10px] font-black uppercase tracking-widest ${i === 3 ? 'text-brand-gold' : 'text-white/20'}`}>
                    {['Sat', 'Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri'][i]}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-brand-navy rounded-[40px] p-8 border-2 border-brand-gold/10 relative overflow-hidden">
            <div className="absolute bottom-0 left-0 w-32 h-32 bg-brand-gold/5 blur-[60px]" />
            
            <div className="flex items-center justify-between mb-8 relative z-10">
              <div className="space-y-1">
                <h4 className="text-2xl font-black text-white">معدل التعدين</h4>
                <p className="text-[10px] font-bold text-white/20 uppercase tracking-[0.2em]">Mining Efficiency</p>
              </div>
              <button 
                onClick={() => {
                  useStore.getState().showConfirm({
                    title: 'تعزيز التعدين',
                    message: 'هل أنت متأكد من رغبتك في دفع 500 قرش لزيادة سرعة التعدين؟',
                    confirmText: 'نعم، قم بالتعزيز',
                    type: 'info',
                    onConfirm: () => useStore.getState().boostMiningRate()
                  });
                }}
                className="gold-gradient px-5 py-2.5 rounded-xl text-[10px] font-black text-brand-navy uppercase tracking-widest hover:scale-105 transition-all shadow-lg shadow-brand-gold/20 flex items-center gap-2"
              >
                تعزيز (500 قرش)
              </button>
            </div>

            <div className="space-y-6 relative z-10">
              <div className="flex items-end gap-3">
                <span className="text-6xl font-black text-brand-gold tracking-tighter">{user?.miningRate}</span>
                <div className="mb-2">
                  <p className="text-xs font-black text-white uppercase tracking-widest">قرش / ساعة</p>
                  <p className="text-[10px] font-bold text-white/20 uppercase tracking-widest">Current Rate</p>
                </div>
              </div>
              
              <div className="space-y-2">
                <div className="flex justify-between text-[10px] font-black uppercase tracking-widest">
                  <span className="text-brand-gold">Progress</span>
                  <span className="text-white/40">85%</span>
                </div>
                <div className="w-full h-3 bg-white/5 rounded-full overflow-hidden p-0.5 border border-white/5">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: '85%' }}
                    transition={{ duration: 1.5, ease: "easeOut" }}
                    className="h-full gold-gradient rounded-full shadow-lg shadow-brand-gold/20"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Transfer Balance */}
          <div className="bg-brand-navy rounded-[40px] p-8 border-2 border-brand-gold/10 relative overflow-hidden">
            <div className="flex items-center justify-between mb-6 relative z-10">
              <div className="space-y-1">
                <h4 className="text-2xl font-black text-white">تحويل رصيد</h4>
                <p className="text-[10px] font-bold text-white/20 uppercase tracking-[0.2em]">Transfer Coins</p>
              </div>
            </div>
            <div className="space-y-4 relative z-10">
              <input 
                type="text" 
                id="transferPhone"
                placeholder="رقم هاتف المستلم" 
                className="w-full bg-white/5 border border-white/10 rounded-2xl px-4 py-3 text-white placeholder:text-white/20 focus:outline-none focus:border-brand-gold/50 transition-colors"
              />
              <input 
                type="number" 
                id="transferAmount"
                placeholder="المبلغ (قروش)" 
                className="w-full bg-white/5 border border-white/10 rounded-2xl px-4 py-3 text-white placeholder:text-white/20 focus:outline-none focus:border-brand-gold/50 transition-colors"
              />
              <button 
                onClick={() => {
                  const phone = (document.getElementById('transferPhone') as HTMLInputElement)?.value;
                  const amount = parseInt((document.getElementById('transferAmount') as HTMLInputElement)?.value || '0');
                  if (!phone || amount <= 0) {
                    useStore.getState().addToast('الرجاء إدخال رقم هاتف ومبلغ صحيح', 'warning');
                    return;
                  }
                  useStore.getState().showConfirm({
                    title: 'تأكيد التحويل',
                    message: `هل أنت متأكد من تحويل ${amount} قرش إلى الرقم ${phone}؟`,
                    confirmText: 'تأكيد التحويل',
                    type: 'warning',
                    onConfirm: () => {
                      useStore.getState().transferBalance(phone, amount);
                      (document.getElementById('transferPhone') as HTMLInputElement).value = '';
                      (document.getElementById('transferAmount') as HTMLInputElement).value = '';
                    }
                  });
                }}
                className="w-full gold-gradient py-3 rounded-2xl text-brand-navy font-black uppercase tracking-widest hover:scale-[1.02] transition-all shadow-lg shadow-brand-gold/20"
              >
                تحويل الآن
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Favorites Content */}
      {activeSubTab === 'favorites' && (
        <div className="px-6 space-y-4">
          {properties.filter(p => favorites.includes(p.id)).map((p, index) => (
            <div key={p.id} className={`rounded-3xl p-4 flex gap-4 group hover:border-brand-gold/30 transition-all border border-white/5 ${index % 2 === 0 ? 'bg-white/5' : 'bg-transparent'}`}>
              <img src={p.images[0]} className="w-24 h-24 rounded-2xl object-cover" />
              <div className="flex-1 flex flex-col justify-between py-1">
                <div>
                  <h4 className="font-black text-lg">{p.title}</h4>
                  <p className="text-xs text-brand-gold font-bold">{p.price.toLocaleString()} {p.currency}</p>
                </div>
                <button 
                  onClick={() => setActiveTab('feed')}
                  className="flex items-center gap-1 text-[10px] font-black text-brand-gold uppercase tracking-widest"
                >
                  عرض في الرئيسية <ArrowUpRight className="w-3 h-3" />
                </button>
              </div>
              <button 
                onClick={() => useStore.getState().toggleFavorite(p.id)}
                className="self-center p-3 bg-white/5 rounded-xl text-red-500 border border-white/5"
              >
                <Heart className="w-5 h-5 fill-current" />
              </button>
            </div>
          ))}
          {favorites.length === 0 && (
            <div className="text-center py-20 space-y-4">
              <Heart className="w-16 h-16 text-white/10 mx-auto" />
              <p className="text-white/40 font-bold">لا توجد عقارات مفضلة بعد</p>
              <button 
                onClick={() => setActiveTab('feed')}
                className="text-brand-gold font-black uppercase tracking-widest text-xs"
              >
                اكتشف العقارات الآن
              </button>
            </div>
          )}
        </div>
      )}

      {/* Ads Content */}
      {activeSubTab === 'ads' && (
        <div className="px-6 space-y-4">
          {useStore.getState().properties.filter(p => p.ownerId === user?.id).map((p, index) => (
            <div key={p.id} className={`rounded-3xl p-4 flex gap-4 border border-white/5 ${index % 2 === 0 ? 'bg-white/5' : 'bg-transparent'}`}>
              <img src={p.images[0]} className="w-24 h-24 rounded-2xl object-cover" />
              <div className="flex-1 flex flex-col justify-between py-1">
                <div>
                  <h4 className="font-black text-lg">{p.title}</h4>
                  <p className="text-xs text-brand-gold font-bold">{p.price.toLocaleString()} {p.currency}</p>
                </div>
                <div className="flex items-center gap-4 text-[10px] font-black text-white/40 uppercase tracking-widest">
                  <span>{p.views} مشاهدة</span>
                  <span>{p.likes} إعجاب</span>
                </div>
              </div>
              <div className="flex flex-col gap-2 self-center">
                <button 
                  onClick={() => useStore.getState().addToast('سيتم توفير لوحة تحكم الإعلانات في التحديث القادم.', 'info')}
                  className="p-3 bg-white/5 rounded-xl text-brand-gold hover:bg-brand-gold hover:text-brand-navy transition-all border border-white/5"
                >
                  <Settings className="w-5 h-5" />
                </button>
                <button 
                  onClick={() => {
                    useStore.getState().showConfirm({
                      title: 'حذف الإعلان',
                      message: 'هل أنت متأكد من رغبتك في حذف هذا الإعلان نهائياً؟ لا يمكن التراجع عن هذا الإجراء.',
                      confirmText: 'حذف نهائياً',
                      type: 'danger',
                      onConfirm: () => useStore.getState().deleteProperty(p.id)
                    });
                  }}
                  className="p-3 bg-white/5 rounded-xl text-red-500 hover:bg-red-500 hover:text-white transition-all border border-white/5"
                >
                  <XCircle className="w-5 h-5" />
                </button>
              </div>
            </div>
          ))}
          <button 
            onClick={() => useStore.getState().setAddProperty(true)}
            className="w-full h-20 border-2 border-dashed border-brand-gold/20 rounded-3xl flex items-center justify-center gap-4 text-brand-gold/40 hover:text-brand-gold hover:border-brand-gold/40 transition-all"
          >
            <Plus className="w-6 h-6" />
            <span className="font-black">إضافة إعلان جديد</span>
          </button>
        </div>
      )}

      {/* General Content */}
      {activeSubTab === 'general' && (
        <div className="px-6 space-y-4">
          <MenuLink 
            icon={<UserIcon className="w-6 h-6" />} 
            label="تعديل الملف الشخصي" 
            onClick={() => useStore.getState().addToast('سيتم توفير صفحة تعديل الملف الشخصي قريباً.', 'info')}
          />
          <MenuLink 
            icon={<ShieldCheck className="w-6 h-6" />} 
            label="الأمان والخصوصية" 
            onClick={() => useStore.getState().addToast('إعدادات الأمان والخصوصية قيد التطوير.', 'info')}
          />
          <MenuLink 
            icon={<Globe className="w-6 h-6" />} 
            label="اللغة والإعدادات" 
            onClick={() => useStore.getState().addToast('التطبيق يدعم اللغة العربية حالياً فقط.', 'info')}
          />
          <MenuLink 
            icon={<Share2 className="w-6 h-6" />} 
            label="شارك التطبيق" 
            onClick={() => {
              if (navigator.share) {
                navigator.share({
                  title: 'تطبيق ايجار',
                  text: 'حمل تطبيق ايجار الآن واكتشف أفضل العقارات',
                  url: 'https://ejar.app'
                }).catch(() => {});
              } else {
                navigator.clipboard.writeText('https://ejar.app');
                useStore.getState().addToast('تم نسخ رابط التطبيق بنجاح!', 'success');
              }
            }}
          />
        </div>
      )}
      {/* Recharge Modal */}
      <AnimatePresence>
        {showRecharge && (
          <div className="fixed inset-0 z-[5000] flex items-center justify-center p-6">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowRecharge(false)}
              className="absolute inset-0 bg-brand-navy/95 backdrop-blur-2xl"
            />
            <motion.div 
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              className="relative z-10 w-full max-w-md glass-card rounded-[40px] p-8 border-2 border-brand-gold/20"
            >
              <div className="flex items-center justify-between mb-8">
                <div className="space-y-1">
                  <h3 className="text-2xl font-black">شحن الرصيد</h3>
                  <p className="text-[10px] font-bold text-white/20 uppercase tracking-widest">اختر باقة الشحن</p>
                </div>
                <button onClick={() => setShowRecharge(false)} className="w-10 h-10 glass-card rounded-full flex items-center justify-center text-white/40">
                  <X className="w-6 h-6" />
                </button>
              </div>

              <div className="space-y-4">
                {rechargePackages.map((pkg) => (
                  <button 
                    key={pkg.id}
                    onClick={() => handleRecharge(pkg)}
                    className="w-full glass-card rounded-3xl p-6 flex items-center justify-between group hover:border-brand-gold/50 transition-all"
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 gold-gradient rounded-2xl flex items-center justify-center text-brand-navy shadow-lg">
                        <img src={coinLogoUrl} className="w-8 h-8 object-cover" alt="Qirsh" />
                      </div>
                      <div className="text-right">
                        <p className="text-xl font-black">{pkg.coins} قرش</p>
                        {pkg.bonus > 0 && (
                          <p className="text-[10px] font-black text-brand-gold uppercase tracking-widest">Bonus {pkg.bonus}+</p>
                        )}
                      </div>
                    </div>
                    <div className="bg-brand-gold/10 px-4 py-2 rounded-xl text-brand-gold font-black">
                      ${pkg.price}
                    </div>
                  </button>
                ))}
              </div>

              <button 
                onClick={() => setShowRecharge(false)}
                className="w-full h-16 gold-gradient rounded-3xl text-brand-navy font-black text-xl mt-8 shadow-xl shadow-brand-gold/20"
              >
                اشحن الآن
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

function StatCard({ label, value, icon, onClick }: { label: string, value: string, icon: any, onClick?: () => void }) {
  return (
    <button 
      onClick={onClick}
      className="w-full text-right bg-white/5 rounded-3xl p-6 space-y-2 hover:bg-white/10 transition-all border border-white/5"
    >
      <div className="text-brand-gold/40">{icon}</div>
      <div>
        <p className="text-[10px] font-black text-white/40 uppercase tracking-widest">{label}</p>
        <p className="text-2xl font-black">{value}</p>
      </div>
    </button>
  );
}

function MenuLink({ icon, label, onClick }: { icon: any, label: string, onClick?: () => void }) {
  return (
    <button 
      onClick={onClick}
      className="w-full h-16 bg-white/5 rounded-2xl px-6 flex items-center justify-between group hover:bg-white/10 transition-all border border-white/5"
    >
      <div className="flex items-center gap-4">
        <div className="text-brand-gold/40 group-hover:text-brand-gold transition-colors">{icon}</div>
        <span className="font-bold">{label}</span>
      </div>
      <ArrowUpRight className="w-4 h-4 text-white/10 group-hover:text-brand-gold transition-colors" />
    </button>
  );
}

function TabButton({ active, label, onClick }: { active: boolean, label: string, onClick: () => void }) {
  return (
    <button 
      onClick={onClick}
      className={`flex-1 py-3 rounded-xl text-[10px] font-black transition-all ${active ? 'bg-brand-gold text-brand-navy shadow-lg' : 'text-white/40 hover:text-white'}`}
    >
      {label}
    </button>
  );
}
