/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { motion } from 'motion/react';
import { Clock, ShieldCheck, CheckCircle2, Monitor } from 'lucide-react';
import { playClickSound, playChimeSound } from '../utils/audio';

interface PaymentQRProps {
  amount: number;
  onPaymentSuccess: () => void;
  onTimeout: () => void;
  onCancel: () => void;
}

export default function PaymentQR({
  amount,
  onPaymentSuccess,
  onTimeout,
  onCancel
}: PaymentQRProps) {
  const [timeLeft, setTimeLeft] = useState(120); // 2 minutes (120 seconds)
  const [copied, setCopied] = useState(false);

  // Format amount to standard UPI currency format (2 decimal places)
  const formattedAmount = amount.toFixed(2);
  const payeeName = 'DIPs Computers';
  const upiId = 'dipscomputers-7@okicici';
  
  // Construct dynamic UPI deep-link
  const upiLink = `upi://pay?pa=${upiId}&pn=${encodeURIComponent(payeeName)}&am=${formattedAmount}&cu=INR&aid=uGICAgICA5d3eSA`;

  // Timer Countdown Effect
  useEffect(() => {
    if (timeLeft <= 0) {
      onTimeout();
      return;
    }

    const timer = setInterval(() => {
      setTimeLeft((prev) => prev - 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [timeLeft, onTimeout]);

  // Keyboard Shortcut Event Listener (Spacebar)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)) {
        return;
      }
      
      if (e.key === ' ' || e.code === 'Space') {
        e.preventDefault();
        playChimeSound();
        onPaymentSuccess();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [onPaymentSuccess]);

  // Format seconds to MM:SS
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handleCopyLink = () => {
    playClickSound();
    navigator.clipboard.writeText(upiLink);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Determine timer indicator color based on urgency
  const timerColor = 
    timeLeft > 60 
      ? 'text-emerald-400 border-emerald-500/20 bg-emerald-500/5' 
      : timeLeft > 15 
        ? 'text-amber-400 border-amber-500/20 bg-amber-500/5' 
        : 'text-rose-500 border-rose-500/30 bg-rose-500/10 animate-pulse';

  return (
    <div className="flex-1 flex flex-col justify-between p-4 bg-[#d9e2ec] relative overflow-y-auto scrollbar-none">
      {/* Expiry Clock Card floating at the top */}
      <div className="flex justify-between items-center bg-slate-900/90 text-white p-3 rounded-2xl border border-slate-800 shadow-md mb-2">
        <div className="flex items-center gap-2">
          <Clock className="w-3.5 h-3.5 text-blue-400 animate-spin" style={{ animationDuration: '6s' }} />
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-300">QR कालमर्यादा (Expires in)</span>
        </div>
        <span className="text-xs font-mono font-black tracking-wider bg-slate-950 px-2 py-0.5 rounded-lg border border-white/10 text-emerald-400">{formatTime(timeLeft)}</span>
      </div>

      {/* Centered High Fidelity Google Pay QR Card Stand */}
      <div className="flex-1 flex items-center justify-center py-2">
        <div className="w-full max-w-[325px] bg-white rounded-[24px] shadow-[0_15px_30px_rgba(0,0,0,0.12)] border border-gray-100 flex flex-col overflow-hidden">
          {/* Top custom brand color striped bar for DIPs Computers */}
          <div className="w-full h-[7px] bg-gradient-to-r from-blue-600 via-indigo-600 to-cyan-500" />

          <div className="px-5 pt-5 pb-4 flex flex-col items-center">
            {/* DIPs Computers Profile with Custom Brand Logo replacing Google Pay */}
            <div className="flex flex-col items-center text-center mt-1 w-full">
              {/* Professional Tech/Computer Store Logo representation */}
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-700 flex items-center justify-center shadow-lg shadow-blue-500/20 mb-2.5 border border-blue-400/20 relative overflow-hidden">
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,255,255,0.2),transparent)] pointer-events-none" />
                <Monitor className="w-7 h-7 text-white stroke-[2.5]" />
              </div>
              <h2 className="text-2xl font-black bg-gradient-to-r from-blue-600 via-purple-600 to-pink-500 bg-clip-text text-transparent tracking-tight leading-tight uppercase drop-shadow-[0_1px_1px_rgba(0,0,0,0.05)]">DIPs Computers</h2>
              <p className="text-xs text-indigo-600 font-extrabold mt-0.5 tracking-wide">+91 90491 02035</p>
            </div>

            {/* Scan & Pay action text */}
            <div className="text-center mt-3.5">
              <span className="text-xs font-black text-[#3c4043] uppercase tracking-wider font-sans">Scan & pay</span>
            </div>

            {/* QR Code Container */}
            <div className="w-full max-w-[240px] bg-white p-3 rounded-2xl border border-gray-200/80 shadow-inner mt-2.5 flex flex-col items-center justify-center relative">
              {/* Scan laser overlay line to show interactivity */}
              {timeLeft > 0 && (
                <motion.div
                  animate={{ 
                    top: ['12px', '224px', '12px'],
                    opacity: [0.3, 0.8, 0.3]
                  }}
                  transition={{
                    duration: 3,
                    repeat: Infinity,
                    ease: 'easeInOut'
                  }}
                  className="absolute left-3 right-3 h-0.5 bg-gradient-to-r from-transparent via-blue-500 to-transparent shadow-[0_0_8px_rgba(59,130,246,0.6)] pointer-events-none z-20"
                />
              )}
              
              <QRCodeSVG
                value={upiLink}
                size={200}
                level="H"
                includeMargin={false}
                fgColor="#000000"
                id="payment-qr-svg"
                className="select-none"
              />
            </div>

            {/* UPI ID Info Text hidden */}

            {/* Payable Amount Section replacing BHIM UPI */}
            <div className="mt-4 pt-4 border-t border-gray-100 w-full">
              <div className="bg-gradient-to-r from-blue-600 via-indigo-600 to-cyan-600 rounded-2xl p-3.5 flex flex-col items-center justify-center shadow-md shadow-blue-500/10 relative overflow-hidden text-white">
                {/* Decorative background elements */}
                <div className="absolute -right-4 -bottom-4 w-12 h-12 bg-white/10 rounded-full blur-md" />
                <div className="absolute -left-4 -top-4 w-12 h-12 bg-white/10 rounded-full blur-md" />
                
                <span className="text-[10px] font-black text-blue-100 uppercase tracking-widest mb-1 flex items-center gap-1.5 select-none">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  देय रक्कम • Payable Amount
                </span>
                <span className="text-3xl font-black font-mono tracking-tight flex items-baseline gap-0.5">
                  <span className="text-xl font-bold text-emerald-300">₹</span>
                  {formattedAmount}
                </span>
              </div>
            </div>

            {/* Bottom Multi-App support brandstrip */}
            <div className="mt-4 flex items-center justify-center gap-3 opacity-95 pt-1.5 w-full border-t border-gray-50">
              {/* Google Pay logo icon (colored mini) */}
              <div className="flex items-center gap-0.5 text-[9px] font-black text-gray-500 uppercase tracking-tighter">
                <span className="text-[#4285F4]">G</span>
                <span className="text-[#EA4335]">P</span>
                <span className="text-[#FBBC05]">a</span>
                <span className="text-[#34A853]">y</span>
              </div>
              
              {/* Paytm */}
              <span className="text-[10px] font-sans font-black italic tracking-tight text-blue-600">
                pay<span className="text-sky-400">tm</span>
              </span>

              {/* PhonePe */}
              <div className="flex items-center gap-0.5 text-[#5f259f]">
                <div className="w-3.5 h-3.5 rounded-full bg-[#5f259f] flex items-center justify-center text-white text-[8px] font-black">पे</div>
                <span className="text-[9px] font-sans font-bold text-gray-700">PhonePe</span>
              </div>

              {/* Amazon pay */}
              <div className="flex items-center gap-0.5 bg-[#232f3e] text-white px-1.5 py-0.5 rounded-full scale-90">
                <span className="text-[7px] font-sans font-bold text-amber-500">amazon</span>
                <span className="text-[7px] font-sans font-bold text-white">pay</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Simulator / payment done massage confirmation card at the bottom */}
      <div className="mt-4 bg-slate-900/90 border border-slate-800 rounded-2xl p-3 flex flex-col gap-2.5 shadow-lg">
        {/* Primary Simulation Success button */}
        <motion.button
          whileHover={{ scale: 1.01 }}
          whileTap={{ scale: 0.99 }}
          onClick={() => {
            playChimeSound();
            onPaymentSuccess();
          }}
          className="w-full bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 font-bold py-2.5 px-4 rounded-xl shadow-lg shadow-emerald-500/10 flex items-center justify-center gap-1.5 text-xs tracking-wide"
          id="btn-simulate-payment-success"
        >
          <CheckCircle2 className="w-4 h-4 stroke-[2.5]" />
          <span>Confirm Payment Done</span>
          <span className="ml-1.5 px-1.5 py-0.5 text-[9px] font-mono bg-slate-950/20 border border-slate-950/20 rounded text-slate-950 font-black">Space</span>
        </motion.button>
      </div>

      {/* Cancel button */}
      <button
        onClick={() => {
          playClickSound();
          onCancel();
        }}
        className="w-full text-slate-600 hover:text-slate-800 text-xs py-2 text-center underline font-bold transition-colors mt-2"
        id="btn-cancel-payment"
      >
        रद्द करा आणि मागे जा (Cancel)
      </button>
    </div>
  );
}
