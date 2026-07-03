import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ShieldCheck, Power, Bell, X, Search, MessageSquare, 
  CheckCircle, Trash2, Terminal, Upload, Image as ImageIcon, 
  Filter, Wand2, Send, Database, RefreshCcw, ChevronRight
} from 'lucide-react';
import { useStore } from '../store/useStore';
import { runWebScout, runWhatsAppHunter, HunterResult } from '../services/geminiService';
import { cleanImage } from '../lib/imageUtils';

export function AdminPanel() {
  const { setActiveTab } = useStore();
  const [activeSubTab, setActiveSubTab] = useState<'menu' | 'scout' | 'hunter' | 'queue'>('menu');

  return (
    <div className="min-h-screen bg-brand-navy p-4 md:p-8 pb-32">
      {/* Header */}
      <div className="flex justify-between items-center mb-8">
        <button 
          onClick={() => setActiveTab('feed')} 
          className="flex items-center gap-2 p-2 hover:bg-brand-gold/10 rounded-xl transition-all text-brand-gold group"
          title="عودة للخلف"
        >
          <ChevronRight className="w-6 h-6 group-hover:-translate-x-1 transition-transform" />
          <span className="text-xs font-black uppercase tracking-widest hidden md:block">رجوع</span>
        </button>

        <div className="text-end space-y-1">
          <h2 className="text-3xl font-black text-brand-gold flex items-center justify-end gap-3">
            غرفة العمليات
            <ShieldCheck className="w-8 h-8" />
          </h2>
          <p className="text-[10px] font-black text-white/20 uppercase tracking-[0.3em]">Smart Intelligence Dashboard</p>
        </div>
      </div>

      {/* Main Feature Cards instead of inline tabs */}
      {activeSubTab === 'menu' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-12">
          {/* Scout Button */}
          <button 
            onClick={() => setActiveSubTab('scout')}
            className="glass-card rounded-[32px] p-8 flex flex-col items-center justify-center gap-4 hover:border-brand-gold/50 hover:bg-white/10 transition-all group text-center"
          >
            <div className="w-20 h-20 rounded-full bg-brand-gold/10 flex items-center justify-center text-brand-gold group-hover:scale-110 transition-transform">
              <Search className="w-10 h-10" />
            </div>
            <div>
              <h3 className="text-xl font-black text-white mb-2">السمسار الرقمي</h3>
              <p className="text-sm text-white/50">بحث آلي في المواقع العقارية وسحب الإعلانات تلقائياً</p>
            </div>
          </button>

          {/* Hunter Button */}
          <button 
            onClick={() => setActiveSubTab('hunter')}
            className="glass-card rounded-[32px] p-8 flex flex-col items-center justify-center gap-4 hover:border-brand-gold/50 hover:bg-white/10 transition-all group text-center"
          >
            <div className="w-20 h-20 rounded-full bg-green-500/10 flex items-center justify-center text-green-500 group-hover:scale-110 transition-transform">
              <MessageSquare className="w-10 h-10" />
            </div>
            <div>
              <h3 className="text-xl font-black text-white mb-2">صياد الواتساب</h3>
              <p className="text-sm text-white/50">استخراج الإعلانات العقارية من نصوص وصور مجموعات الواتساب</p>
            </div>
          </button>

          {/* Queue Button */}
          <button 
            onClick={() => setActiveSubTab('queue')}
            className="glass-card rounded-[32px] p-8 flex flex-col items-center justify-center gap-4 hover:border-brand-gold/50 hover:bg-white/10 transition-all group text-center relative md:col-span-2 lg:col-span-1"
          >
            {useStore.getState().hunterQueue.length > 0 && (
              <div className="absolute top-6 right-6 bg-red-500 text-white w-8 h-8 rounded-full flex items-center justify-center font-black text-sm animate-bounce">
                {useStore.getState().hunterQueue.length}
              </div>
            )}
            <div className="w-20 h-20 rounded-full bg-blue-500/10 flex items-center justify-center text-blue-500 group-hover:scale-110 transition-transform">
              <Database className="w-10 h-10" />
            </div>
            <div>
              <h3 className="text-xl font-black text-white mb-2">طابور التدقيق</h3>
              <p className="text-sm text-white/50">مراجعة ونشر الإعلانات التي تم اصطيادها</p>
            </div>
          </button>
        </div>
      ) : (
        <AnimatePresence mode="wait">
          {activeSubTab === 'scout' && <WebScoutView key="scout" onBack={() => setActiveSubTab('menu')} />}
          {activeSubTab === 'hunter' && <WhatsAppHunterView key="hunter" onBack={() => setActiveSubTab('menu')} />}
          {activeSubTab === 'queue' && <ApprovalQueueView key="queue" onBack={() => setActiveSubTab('menu')} />}
        </AnimatePresence>
      )}
    </div>
  );
}

function WebScoutView({ onBack }: { onBack: () => void }) {
  const [city, setCity] = useState('صنعاء');
  const [type, setType] = useState('VILLA');
  const [isScanning, setIsScanning] = useState(false);
  const [logs, setLogs] = useState<string[]>(['بانتظار الأوامر...']);
  const addToHunterQueue = useStore(state => state.addToHunterQueue);

  const addLog = (msg: string) => {
    setLogs(prev => [...prev.slice(-15), `[${new Date().toLocaleTimeString()}] ${msg}`]);
  };

  const handleStartScout = async () => {
    setIsScanning(true);
    addLog(`بدء المسح الرقمي في ${city}...`);
    addLog(`البحث عن إعلانات ${type}...`);
    
    try {
      addLog("استدعاء Google Search AI Tool...");
      const results = await runWebScout(city, type);
      addLog(`تم العثور على ${results.length} نتائج محتملة.`);
      
      addLog("تطبيق فلتر تنظيف الصور الأوتوماتيكي...");
      const cleanedResults = await Promise.all(results.map(async (r) => {
        if (r.imageUrl) {
          try {
            const cleaned = await cleanImage(r.imageUrl);
            return { ...r, imageUrl: cleaned };
          } catch (e) {
            return r;
          }
        }
        return r;
      }));
      
      addToHunterQueue(cleanedResults);
      addLog("تم إرسال النتائج إلى طابور التدقيق.");
    } catch (e) {
      addLog("خطأ في عملية البحث.");
    } finally {
      setIsScanning(false);
      addLog("اكتملت المهمة.");
    }
  };

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
      <button 
        onClick={onBack}
        className="flex items-center gap-2 p-2 hover:bg-white/5 rounded-xl transition-all text-white/40 hover:text-white"
      >
        <ChevronRight className="w-5 h-5" />
        <span className="text-xs font-black">عودة للخيارات</span>
      </button>

      <div className="glass-card rounded-[32px] p-6 border-2 border-brand-gold/10">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
          <div className="space-y-2">
            <label className="text-[10px] font-black text-brand-gold uppercase tracking-widest px-4">المدينة المستهدفة</label>
            <input 
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="w-full h-14 bg-white/5 border border-white/10 rounded-2xl px-6 font-bold"
              placeholder="مثال: صنعاء، تعز..."
            />
          </div>
          <div className="space-y-2">
            <label className="text-[10px] font-black text-brand-gold uppercase tracking-widest px-4">نوع العقار</label>
            <select 
              value={type}
              onChange={(e) => setType(e.target.value)}
              className="w-full h-14 bg-white/5 border border-white/10 rounded-2xl px-6 font-bold text-white"
            >
              <option value="VILLA">فيلا</option>
              <option value="APP">شقة</option>
              <option value="LAND">أرض</option>
            </select>
          </div>
        </div>
        <button 
          onClick={handleStartScout}
          disabled={isScanning}
          className={`w-full h-16 rounded-2xl font-black text-lg flex items-center justify-center gap-3 transition-all ${isScanning ? 'bg-blue-500/20 text-blue-500' : 'bg-blue-600 text-white shadow-xl shadow-blue-600/20'}`}
        >
          {isScanning ? <RefreshCcw className="w-6 h-6 animate-spin" /> : <Search className="w-6 h-6" />}
          {isScanning ? 'جاري البحث والتحليل...' : 'تشغيل السمسار الرقمي'}
        </button>
      </div>

      {/* Terminal Log */}
      <div className="bg-black/90 rounded-[24px] p-6 border border-white/5 font-mono text-[10px] space-y-1">
        <div className="flex items-center gap-2 text-white/40 mb-2 border-b border-white/10 pb-2">
          <Terminal className="w-3 h-3" />
          <span>LIVE OPERATION LOG</span>
        </div>
        {logs.map((log, i) => (
          <div key={i} className="text-blue-400">
            <span className="text-white/20 mr-2">»</span>
            {log}
          </div>
        ))}
        {isScanning && <div className="text-blue-400 animate-pulse">_</div>}
      </div>
    </motion.div>
  );
}

function WhatsAppHunterView({ onBack }: { onBack: () => void }) {
  const [chatText, setChatText] = useState('');
  const [images, setImages] = useState<string[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const addToHunterQueue = useStore(state => state.addToHunterQueue);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    Array.from(files).forEach(file => {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImages(prev => [...prev, reader.result as string]);
      };
      reader.readAsDataURL(file);
    });
  };

  const handleStartHunt = async () => {
    if (!chatText || images.length === 0) {
      useStore.getState().addToast('يرجى إضافة نص المحادثة وصورة واحدة على الأقل', 'warning');
      return;
    }

    setIsProcessing(true);
    try {
      const results = await runWhatsAppHunter(chatText, images);
      
      // Clean images before adding to queue
      const cleanedResults = await Promise.all(results.map(async (r) => {
        try {
          const cleaned = await cleanImage(r.imageUrl);
          return { ...r, imageUrl: cleaned };
        } catch (e) {
          return r;
        }
      }));

      addToHunterQueue(cleanedResults);
      setChatText('');
      setImages([]);
      useStore.getState().addToast(`تم استخراج ${results.length} عقارات بنجاح`, 'success');
    } catch (e) {
      console.error(e);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
      <button 
        onClick={onBack}
        className="flex items-center gap-2 p-2 hover:bg-white/5 rounded-xl transition-all text-white/40 hover:text-white"
      >
        <ChevronRight className="w-5 h-5" />
        <span className="text-xs font-black">عودة للخيارات</span>
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Chat Text Input */}
        <div className="glass-card rounded-[32px] p-6 space-y-4">
          <div className="flex items-center gap-2 px-2">
            <MessageSquare className="w-4 h-4 text-brand-gold" />
            <h4 className="text-[10px] font-black text-brand-gold uppercase tracking-widest">نص محادثة الواتساب</h4>
          </div>
          <textarea 
            value={chatText}
            onChange={(e) => setChatText(e.target.value)}
            className="w-full h-80 bg-white/5 border border-white/10 rounded-2xl p-6 text-sm font-bold resize-none focus:border-brand-gold/50 outline-none"
            placeholder="انسخ دردشة جروبات العقارات هنا..."
          />
        </div>

        {/* Image Upload Area */}
        <div className="glass-card rounded-[32px] p-6 space-y-4">
          <div className="flex items-center gap-2 px-2">
            <ImageIcon className="w-4 h-4 text-brand-gold" />
            <h4 className="text-[10px] font-black text-brand-gold uppercase tracking-widest">صور المجموعة</h4>
          </div>
          
          <div 
            onClick={() => fileInputRef.current?.click()}
            className="w-full h-40 border-2 border-dashed border-white/10 rounded-2xl flex flex-col items-center justify-center gap-2 hover:bg-white/5 cursor-pointer transition-all"
          >
            <Upload className="w-8 h-8 text-white/20" />
            <span className="text-[10px] font-black text-white/40">اسحب الصور هنا أو اضغط للرفع</span>
            <input type="file" multiple ref={fileInputRef} onChange={handleImageUpload} className="hidden" accept="image/*" />
          </div>

          <div className="grid grid-cols-3 md:grid-cols-4 gap-2 overflow-y-auto max-h-40 p-1">
            {images.map((img, i) => (
              <div key={i} className="aspect-square relative rounded-lg overflow-hidden group">
                <img src={img} className="w-full h-full object-cover" />
                <button 
                  onClick={(e) => { e.stopPropagation(); setImages(images.filter((_, idx) => idx !== i)); }}
                  className="absolute top-1 right-1 p-1 bg-red-500 rounded-md opacity-0 group-hover:opacity-100 transition-all"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>

      <button 
        onClick={handleStartHunt}
        disabled={isProcessing}
        className={`w-full h-16 rounded-2xl font-black text-lg flex items-center justify-center gap-3 transition-all ${isProcessing ? 'bg-green-500/20 text-green-500' : 'bg-green-600 text-white shadow-xl shadow-green-600/20'}`}
      >
        {isProcessing ? <RefreshCcw className="w-6 h-6 animate-spin" /> : <Wand2 className="w-6 h-6" />}
        {isProcessing ? 'جاري التحليل والمطابقة الذكية...' : 'بدء التحليل والربط الذكي'}
      </button>
    </motion.div>
  );
}

function ApprovalQueueView({ onBack }: { onBack: () => void }) {
  const queue = useStore(state => state.hunterQueue);
  const { removeFromHunterQueue, publishFromQueue } = useStore();
  const [editingId, setEditingId] = useState<string | null>(null);

  if (queue.length === 0) {
    return (
      <div className="py-20 text-center space-y-4 relative">
        <button 
          onClick={onBack}
          className="absolute top-0 right-0 flex items-center gap-2 p-2 hover:bg-white/5 rounded-xl transition-all text-white/40 hover:text-white"
        >
          <ChevronRight className="w-5 h-5" />
          <span className="text-xs font-black">عودة للخيارات</span>
        </button>
        <div className="w-20 h-20 bg-white/5 rounded-full flex items-center justify-center mx-auto">
          <Database className="w-10 h-10 text-white/10" />
        </div>
        <p className="text-white/40 font-bold">طابور التدقيق فارغ حالياً</p>
      </div>
    );
  }

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
      <div className="flex items-center justify-between px-4">
        <button 
          onClick={onBack}
          className="flex items-center gap-2 p-2 hover:bg-white/5 rounded-xl transition-all text-white/40 hover:text-white"
        >
          <ChevronRight className="w-5 h-5" />
          <span className="text-xs font-black">عودة للخيارات</span>
        </button>
        <h3 className="text-xs font-black text-brand-gold uppercase tracking-[0.2em]">{queue.length} عقارات في الانتظار</h3>
      </div>

      <div className="space-y-4 overflow-x-auto">
        <table className="w-full glass-card rounded-[32px] overflow-hidden">
          <thead>
            <tr className="bg-white/5 border-b border-white/5">
              <th className="p-6 text-right text-[10px] font-black text-brand-gold uppercase tracking-widest w-40">الصورة (منظفة)</th>
              <th className="p-6 text-right text-[10px] font-black text-brand-gold uppercase tracking-widest">البيانات المستخرجة</th>
              <th className="p-6 text-right text-[10px] font-black text-brand-gold uppercase tracking-widest">رقم الجوال</th>
              <th className="p-6 text-right text-[10px] font-black text-brand-gold uppercase tracking-widest">الإجراءات</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {queue.map(item => (
              <tr key={item.id} className="hover:bg-white/5 transition-colors">
                <td className="p-6">
                  <div className="w-32 aspect-[4/3] rounded-xl overflow-hidden border border-white/10 relative group">
                    <img src={item.imageUrl} className="w-full h-full object-cover" />
                    <div className="absolute inset-0 bg-brand-gold/10 opacity-0 group-hover:opacity-100 transition-all flex items-center justify-center">
                      <Filter className="w-5 h-5 text-brand-gold" />
                    </div>
                  </div>
                </td>
                <td className="p-6">
                  <div className="space-y-1">
                    <h5 className="font-black text-lg text-white">{item.title}</h5>
                    <div className="flex items-center gap-3">
                      <span className="text-xs font-bold text-brand-gold">{item.price.toLocaleString()} ر.ي</span>
                      <span className="w-1 h-1 bg-white/20 rounded-full" />
                      <span className="text-xs font-bold text-white/40">{item.location.neighborhood}</span>
                    </div>
                    <div className="flex items-center gap-2">
                       <span className={`text-[8px] font-black px-2 py-0.5 rounded-md ${item.source === 'web' ? 'bg-blue-500/20 text-blue-500' : 'bg-green-500/20 text-green-500'}`}>
                         {item.source === 'web' ? 'WEB SCOUT' : 'WHATSAPP'}
                       </span>
                       <button 
                         onClick={() => {
                           const newText = prompt('انسخ النص الجديد لتحديث بيانات هذا العقار ذكياً:');
                           if(newText) {
                             // This would call a scrubber function, for now we simulate or use a simple logic
                             useStore.getState().addToast('جاري تحديث البيانات بالذكاء الاصطناعي...', 'info');
                           }
                         }}
                         className="p-1 hover:bg-brand-gold/20 rounded text-brand-gold"
                         title="غربلة ذكية"
                       >
                         <Wand2 className="w-3 h-3" />
                       </button>
                    </div>
                  </div>
                </td>
                <td className="p-6">
                  <input 
                    defaultValue={item.ownerPhone || ''}
                    className="bg-white/5 border border-white/10 rounded-xl px-4 py-2 text-sm font-bold w-40"
                    placeholder="لا يوجد رقم"
                  />
                </td>
                <td className="p-6">
                  <div className="flex gap-2">
                    <button 
                      onClick={() => publishFromQueue(item.id, {})}
                      className="w-10 h-10 bg-green-500/20 text-green-500 rounded-xl flex items-center justify-center hover:bg-green-500 hover:text-white transition-all shadow-lg shadow-green-500/10"
                    >
                      <CheckCircle className="w-5 h-5" />
                    </button>
                    <button 
                      onClick={() => removeFromHunterQueue(item.id)}
                      className="w-10 h-10 bg-red-500/20 text-red-500 rounded-xl flex items-center justify-center hover:bg-red-500 hover:text-white transition-all shadow-lg shadow-red-500/10"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </motion.div>
  );
}

function HunterTabButton({ active, icon, label, onClick, badge }: { active: boolean, icon: any, label: string, onClick: () => void, badge?: string }) {
  return (
    <button 
      onClick={onClick}
      className={`flex-1 min-w-max h-14 rounded-xl px-6 flex items-center justify-center gap-3 text-xs font-black transition-all relative ${active ? 'bg-brand-gold text-brand-navy shadow-lg' : 'text-white/40 hover:text-white hover:bg-white/5'}`}
    >
      {icon}
      {label}
      {badge && (
        <span className="absolute -top-1 -right-1 w-6 h-6 bg-red-500 text-white text-[10px] rounded-full flex items-center justify-center border-2 border-brand-navy font-black">
          {badge}
        </span>
      )}
    </button>
  );
}
