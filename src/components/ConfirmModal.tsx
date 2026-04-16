import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { AlertTriangle, CheckCircle2, Info, XCircle } from 'lucide-react';
import { useStore } from '../store/useStore';

export function ConfirmModal() {
  const { confirmDialog, hideConfirm } = useStore();

  if (!confirmDialog.isOpen) return null;

  const icons = {
    danger: <XCircle className="w-12 h-12 text-red-500" />,
    warning: <AlertTriangle className="w-12 h-12 text-yellow-500" />,
    success: <CheckCircle2 className="w-12 h-12 text-green-500" />,
    info: <Info className="w-12 h-12 text-brand-gold" />
  };

  const type = confirmDialog.type || 'info';

  return (
    <div className="fixed inset-0 z-[6000] flex items-center justify-center p-6">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={hideConfirm}
        className="absolute inset-0 bg-brand-navy/90 backdrop-blur-sm"
      />
      <motion.div
        initial={{ scale: 0.9, opacity: 0, y: 20 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.9, opacity: 0, y: 20 }}
        className="relative z-10 w-full max-w-sm glass-card rounded-[32px] p-8 border border-white/10 text-center space-y-6"
      >
        <div className="flex justify-center">
          <div className={`p-4 rounded-full bg-white/5 border border-white/10`}>
            {icons[type]}
          </div>
        </div>
        <div className="space-y-2">
          <h3 className="text-2xl font-black text-white">{confirmDialog.title}</h3>
          <p className="text-white/60 text-sm leading-relaxed">{confirmDialog.message}</p>
        </div>
        <div className="flex gap-3 pt-2">
          <button
            onClick={hideConfirm}
            className="flex-1 h-12 rounded-xl font-bold text-white/60 bg-white/5 hover:bg-white/10 transition-colors"
          >
            {confirmDialog.cancelText || 'إلغاء'}
          </button>
          <button
            onClick={() => {
              if (confirmDialog.onConfirm) confirmDialog.onConfirm();
              hideConfirm();
            }}
            className={`flex-1 h-12 rounded-xl font-black transition-colors ${
              type === 'danger' ? 'bg-red-500/20 text-red-500 hover:bg-red-500/30' :
              type === 'warning' ? 'bg-yellow-500/20 text-yellow-500 hover:bg-yellow-500/30' :
              'gold-gradient text-brand-navy'
            }`}
          >
            {confirmDialog.confirmText || 'تأكيد'}
          </button>
        </div>
      </motion.div>
    </div>
  );
}
