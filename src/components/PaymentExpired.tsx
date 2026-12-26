/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect } from 'react';
import { motion } from 'motion/react';
import { AlertTriangle, RefreshCcw } from 'lucide-react';
import { playClickSound } from '../utils/audio';

interface PaymentExpiredProps {
  amount: number;
  onReset: () => void;
}

export default function PaymentExpired({ amount, onReset }: PaymentExpiredProps) {
  // Keyboard Shortcut Event Listener (Spacebar)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)) {
        return;
      }
      
      if (e.key === ' ' || e.code === 'Space') {
        e.preventDefault();
        playClickSound();
        onReset();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [onReset]);

  return (
    <div className="flex-1 flex flex-col justify-between p-5 bg-slate-950 text-slate-100 text-center">
      
      {/* Expiry Details */}
      <div className="flex-1 flex flex-col items-center justify-center py-10">
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.4 }}
          className="w-16 h-16 bg-rose-500/10 border border-rose-500/20 rounded-full flex items-center justify-center text-rose-500 mb-6"
        >
          <AlertTriangle className="w-8 h-8" />
        </motion.div>

        <h3 className="text-xl font-display font-extrabold text-rose-500">QR कोड कालबाह्य झाला!</h3>
        <p className="text-xs text-slate-400 mt-2 max-w-xs mx-auto">
          सुरक्षेच्या कारणास्तव २ मिनिटांची कालमर्यादा संपली आहे. कृपया नवीन क्युआर कोड तयार करा.
        </p>
        <p className="text-xs text-slate-400 mt-1">
          (The QR code has expired for security. Please generate a new one.)
        </p>

        {/* Failed Amount info */}
        <div className="mt-6 px-4 py-2 bg-slate-900 border border-slate-800/80 rounded-xl font-mono text-sm text-slate-400">
          प्रलंबित रक्कम: <span className="text-rose-400 font-bold">₹{amount.toFixed(2)}</span>
        </div>
      </div>

      {/* Recalculate / Try again action */}
      <motion.button
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        onClick={() => {
          playClickSound();
          onReset();
        }}
        className="w-full bg-slate-900 border border-slate-800 hover:bg-slate-800 text-slate-100 font-display font-semibold py-4 px-6 rounded-2xl flex items-center justify-center gap-2 text-sm transition-all duration-300 animate-pulse"
        id="btn-expired-retry"
      >
        <RefreshCcw className="w-4 h-4 text-emerald-400" />
        <span>पुन्हा प्रयत्न करा (Try Again)</span>
        <kbd className="px-2 py-0.5 text-xs font-mono bg-slate-850 border border-slate-700 rounded text-slate-300 font-bold ml-1">Space</kbd>
      </motion.button>
    </div>
  );
}
