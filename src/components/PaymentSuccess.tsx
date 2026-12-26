/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { CheckCircle2, Copy, Check, Volume2, ArrowRight, Download, Sparkles, Share2 } from 'lucide-react';
import { playClickSound, playOperatorSound } from '../utils/audio';

interface PaymentSuccessProps {
  amount: number;
  onReset: () => void;
}

export default function PaymentSuccess({ amount, onReset }: PaymentSuccessProps) {
  const [copied, setCopied] = useState(false);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [isPlayingVoice, setIsPlayingVoice] = useState(false);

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

  // Generate random stable transaction details
  const [txnId] = useState(() => 'TXN' + Math.floor(Math.random() * 900000000000 + 100000000000));
  const [utr] = useState(() => Math.floor(Math.random() * 900000000000).toString());
  const [timestamp] = useState(() => {
    const d = new Date();
    return d.toLocaleDateString('mr-IN', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    }) + ' ' + d.toLocaleTimeString('mr-IN', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: true
    });
  });

  // Soundbox style speech synthesis voice announcement!
  const triggerSoundboxSpeech = () => {
    if ('speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel(); // Stop any ongoing speech
        setIsPlayingVoice(true);

        // Precise Marathi Speech Text
        const speechText = `नमस्कार दिप्स कॉम्पुटर्स वर ${amount} रुपयांचे पेमेंट यशस्वीरित्या प्राप्त झाले.`;
        
        const utterance = new SpeechSynthesisUtterance(speechText);
        utterance.lang = 'mr-IN'; // Explicitly set Marathi language code
        
        // Find local Marathi voice or fallback to Hindi/Indian voices
        const availableVoices = window.speechSynthesis.getVoices();
        const marathiVoice = availableVoices.find(v => v.lang.includes('mr-IN') || v.name.toLowerCase().includes('marathi'));
        const hindiVoice = availableVoices.find(v => v.lang.includes('hi-IN') || v.name.toLowerCase().includes('hindi'));
        const indianVoice = availableVoices.find(v => v.lang.includes('en-IN') || v.name.toLowerCase().includes('india'));

        if (marathiVoice) {
          utterance.voice = marathiVoice;
        } else if (hindiVoice) {
          utterance.voice = hindiVoice;
        } else if (indianVoice) {
          utterance.voice = indianVoice;
        }
        
        utterance.rate = 0.90; // Premium steady soundbox rate
        utterance.pitch = 1.0;
        utterance.onend = () => setIsPlayingVoice(false);
        utterance.onerror = () => setIsPlayingVoice(false);

        window.speechSynthesis.speak(utterance);
      } catch (err) {
        console.error('Speech synthesis error:', err);
        setIsPlayingVoice(false);
      }
    }
  };

  useEffect(() => {
    // Populate Speech Voices
    const loadVoices = () => {
      if ('speechSynthesis' in window) {
        setVoices(window.speechSynthesis.getVoices());
      }
    };
    loadVoices();
    if ('speechSynthesis' in window) {
      window.speechSynthesis.onvoiceschanged = loadVoices;
    }

    // Play soundbox automatically on entry!
    // Give it a tiny delay for browser interaction policies
    const speechTimeout = setTimeout(() => {
      triggerSoundboxSpeech();
    }, 600);

    return () => {
      clearTimeout(speechTimeout);
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, [amount]);

  const handleCopyReceipt = () => {
    playClickSound();
    const text = `DIPs Computers Receipt\nAmount: ₹${amount.toFixed(2)}\nTxn ID: ${txnId}\nUTR: ${utr}\nTime: ${timestamp}\nStatus: SUCCESS`;
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="flex-1 flex flex-col justify-between p-5 bg-slate-950 text-slate-100">
      
      {/* Upper Success Celebration Card */}
      <div className="flex flex-col items-center justify-center pt-6 pb-2 text-center relative overflow-hidden">
        {/* Animated Green Glow Ring */}
        <div className="absolute w-44 h-44 rounded-full bg-emerald-500/15 blur-2xl pointer-events-none" />

        {/* Dynamic Float Sparkles */}
        <div className="absolute top-1/4 left-1/4 w-1.5 h-1.5 rounded-full bg-emerald-400 animate-float" style={{ animationDelay: '0s' }} />
        <div className="absolute top-1/3 right-1/4 w-2 h-2 rounded-full bg-emerald-300 animate-float" style={{ animationDelay: '0.4s' }} />
        <div className="absolute bottom-1/4 left-1/3 w-1.5 h-1.5 rounded-full bg-emerald-400 animate-float" style={{ animationDelay: '0.8s' }} />

        {/* Big Check Icon Animation */}
        <motion.div
          initial={{ scale: 0, rotate: -30 }}
          animate={{ scale: [0, 1.2, 1], rotate: 0 }}
          transition={{ duration: 0.6, ease: 'easeOut' }}
          className="relative w-20 h-20 bg-emerald-500 rounded-full flex items-center justify-center shadow-lg shadow-emerald-500/30"
        >
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.3 }}
          >
            <CheckCircle2 className="w-12 h-12 text-slate-950 stroke-[2.5]" />
          </motion.div>
        </motion.div>

        {/* Announcement Header */}
        <motion.h2
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="text-2xl font-display font-extrabold text-emerald-400 mt-5"
        >
          पेमेंट यशस्वी झाले!
        </motion.h2>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="text-xs text-slate-300 mt-1"
        >
          Payment Received Successfully
        </motion.p>

        {/* Dynamic Amount Badge */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.55 }}
          className="mt-4 px-6 py-2.5 bg-slate-900 border border-slate-800 rounded-2xl flex flex-col items-center justify-center"
        >
          <span className="text-3xl font-display font-black text-slate-50 flex items-baseline gap-1">
            <span className="text-lg text-emerald-400 font-semibold">₹</span>
            <span>{amount.toFixed(2)}</span>
          </span>
          <span className="text-[10px] text-slate-400 font-medium tracking-wide mt-0.5">DIPs Computers</span>
        </motion.div>

        {/* Play Soundbox Voice Button */}
        <motion.button
          onClick={() => {
            playOperatorSound();
            triggerSoundboxSpeech();
          }}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          className={`mt-4 px-4 py-2 rounded-full border text-xs font-semibold flex items-center gap-2 transition-all duration-300 ${
            isPlayingVoice 
              ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30' 
              : 'bg-slate-900 text-slate-300 border-slate-800 hover:bg-slate-800'
          }`}
          id="btn-voice-replay"
        >
          <Volume2 className={`w-4 h-4 ${isPlayingVoice ? 'animate-bounce' : ''}`} />
          {isPlayingVoice ? 'घोषणा चालू आहे...' : 'ध्वनी पुन्हा ऐका (Replay Voice)'}
        </motion.button>
      </div>

      {/* Transaction Receipt Details Card */}
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6 }}
        className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-4 my-3 text-sm font-mono relative"
      >
        <span className="absolute -top-2.5 left-4 px-2 py-0.5 bg-slate-800 text-[9px] font-bold text-slate-300 rounded border border-slate-700 uppercase tracking-widest">
          पावती (Receipt)
        </span>

        <div className="space-y-2.5 mt-1">
          <div className="flex justify-between items-center text-xs pb-1.5 border-b border-slate-800/40">
            <span className="text-slate-400">मर्चंट (Merchant)</span>
            <span className="text-slate-200 font-bold font-sans">DIPs Computers</span>
          </div>
          <div className="flex justify-between items-center text-xs pb-1.5 border-b border-slate-800/40">
            <span className="text-slate-400">व्यवहार ID (Transaction ID)</span>
            <span className="text-slate-200 font-medium text-[11px] select-all">{txnId}</span>
          </div>
          <div className="flex justify-between items-center text-xs pb-1.5 border-b border-slate-800/40">
            <span className="text-slate-400">युटीआर (UTR Ref No.)</span>
            <span className="text-slate-200 font-medium text-[11px] select-all">{utr}</span>
          </div>
          <div className="flex justify-between items-center text-xs pb-1.5 border-b border-slate-800/40">
            <span className="text-slate-400">वेळ व दिनांक (Time & Date)</span>
            <span className="text-slate-200 font-sans text-right">{timestamp}</span>
          </div>
          <div className="flex justify-between items-center text-xs">
            <span className="text-slate-400">स्थिती (Status)</span>
            <span className="text-emerald-400 font-bold flex items-center gap-1 text-[11px]">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
              SUCCESS
            </span>
          </div>
        </div>
      </motion.div>

      {/* Share / Copy Utilities */}
      <div className="flex gap-2 mb-4">
        <button
          onClick={handleCopyReceipt}
          className="flex-1 py-3 px-4 rounded-xl bg-slate-900 border border-slate-800 text-xs font-semibold text-slate-300 hover:bg-slate-800 active:scale-95 transition-all flex items-center justify-center gap-1.5"
          id="btn-copy-receipt"
        >
          {copied ? (
            <>
              <Check className="w-4 h-4 text-emerald-400" />
              कॉपी झाली!
            </>
          ) : (
            <>
              <Copy className="w-4 h-4 text-slate-400" />
              पावती कॉपी करा
            </>
          )}
        </button>

        <button
          onClick={() => {
            playClickSound();
            if (navigator.share) {
              navigator.share({
                title: 'DIPs Computers Payment Receipt',
                text: `DIPs Computers Payment of ₹${amount.toFixed(2)} received successfully! Txn: ${txnId}`,
              }).catch(() => {});
            } else {
              alert("आपली पावती यशस्वीरित्या सेव्ह झाली!");
            }
          }}
          className="py-3 px-4 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 hover:bg-slate-800 active:scale-95 transition-all flex items-center justify-center"
          id="btn-share-receipt"
          title="Share Receipt"
        >
          <Share2 className="w-4 h-4 text-slate-400" />
        </button>
      </div>

      {/* Done Trigger Back to Calculator */}
      <motion.button
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        onClick={() => {
          playClickSound();
          onReset();
        }}
        className="w-full bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 font-display font-bold py-4 px-6 rounded-2xl shadow-lg shadow-emerald-500/15 flex items-center justify-center gap-2 text-base transition-all duration-300"
        id="btn-success-done"
      >
        <span>New Payment</span>
        <kbd className="px-2 py-0.5 text-xs font-mono bg-slate-950/20 border border-slate-950/10 rounded text-slate-950 font-bold">Space</kbd>
        <ArrowRight className="w-5 h-5 stroke-[2.5]" />
      </motion.button>
    </div>
  );
}
