import React from 'react';
import { useStore } from '../store/useStore';
import { ShieldCheck, Power, Bell, X } from 'lucide-react';

export function AdminPanel() {
  const { properties, setActiveTab, addToast } = useStore();

  const togglePropertyStatus = (id: string, currentStatus: 'active' | 'archived') => {
    const newStatus = currentStatus === 'active' ? 'archived' : 'active';
    // Logic to update property status in store
    useStore.getState().updatePropertyStatus(id, newStatus);
    addToast(`تم تغيير حالة العقار إلى ${newStatus}`, 'success');
  };

  return (
    <div className="min-h-screen bg-brand-navy p-8">
      <div className="flex justify-between items-center mb-8">
        <h2 className="text-3xl font-black text-brand-gold">غرفة العمليات</h2>
        <button onClick={() => setActiveTab('feed')} className="p-2 text-white/40 hover:text-white">
          <X className="w-8 h-8" />
        </button>
      </div>
      
      <div className="space-y-4">
        {properties.map(p => (
          <div key={p.id} className="bg-white/5 rounded-3xl p-6 flex items-center justify-between border border-white/5">
            <div>
              <h3 className="font-black text-lg">{p.title}</h3>
              <p className="text-xs text-white/40">{p.location.address}</p>
            </div>
            <div className="flex gap-2">
              <button 
                onClick={() => togglePropertyStatus(p.id, p.status)}
                className={`p-3 rounded-xl ${p.status === 'active' ? 'bg-green-500/20 text-green-500' : 'bg-red-500/20 text-red-500'}`}
              >
                <Power className="w-5 h-5" />
              </button>
              <button className="p-3 bg-brand-gold/10 text-brand-gold rounded-xl">
                <Bell className="w-5 h-5" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
