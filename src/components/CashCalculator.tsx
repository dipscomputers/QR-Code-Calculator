/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Trash2, QrCode, Copy, Check } from 'lucide-react';
import { playClickSound, playOperatorSound, playChimeSound } from '../utils/audio';

interface CashCalculatorProps {
  onGenerateQR: (amount: number) => void;
}

interface Denomination {
  value: number;
  label: string;
}

const DENOMINATIONS: Denomination[] = [
  { value: 500, label: '₹५००' },
  { value: 200, label: '₹२००' },
  { value: 100, label: '₹१००' },
  { value: 50, label: '₹५०' },
  { value: 20, label: '₹२०' },
  { value: 10, label: '₹१०' }
];

const MARATHI_NUMS: Record<number, string> = {
  0: 'शून्य', 1: 'एक', 2: 'दोन', 3: 'तीन', 4: 'चार', 5: 'पाच', 6: 'सहा', 7: 'सात', 8: 'आठ', 9: 'नऊ', 10: 'दहा',
  11: 'अकरा', 12: 'बारा', 13: 'तेरा', 14: 'चौदा', 15: 'पंधरा', 16: 'सोळा', 17: 'सतरा', 18: 'अठरा', 19: 'एकोणीस', 20: 'वीस',
  21: 'एकवीस', 22: 'बावीस', 23: 'तेवीस', 24: 'चोवीस', 25: 'पंचवीस', 26: 'सव्वीस', 27: 'सत्तावीस', 28: 'अठ्ठावीस', 29: 'एकोणतीस', 30: 'तीस',
  31: 'एकतीस', 32: 'बत्तीस', 33: 'तेहतीस', 34: 'चौतीस', 35: 'पस्तीस', 36: 'छत्तीस', 37: 'सदतीस', 38: 'अडतीस', 39: 'एकोणचाळीस', 40: 'चाळीस',
  41: 'एकचाळीस', 42: 'बेचाळीस', 43: 'तेचाळीस', 44: 'चवेचाळीस', 45: 'पंचेचाळीस', 46: 'शेचाळीस', 47: 'सत्ताचाळीस', 48: 'अठ्ठेचाळीस', 49: 'एकोणपन्नास', 50: 'पन्नास',
  51: 'एकावन्न', 52: 'बावन', 53: 'त्र्यावन्न', 54: 'चोवन्न', 55: 'पंचावन्न', 56: 'छप्पन्न', 57: 'सत्तावन्न', 58: 'अठ्ठावन्न', 59: 'एकोणसाठ', 60: 'साठ',
  61: 'एकसष्ठ', 62: 'बासष्ठ', 63: 'त्रेसष्ठ', 64: 'चौसष्ठ', 65: 'पासष्ठ', 66: 'सहासष्ठ', 67: 'सडसष्ठ', 68: 'अडसष्ठ', 69: 'एकोणसत्तर', 70: 'सत्तर',
  71: 'एकाहत्तर', 72: 'बाहत्तर', 73: 'त्र्याहत्तर', 74: 'चोहोत्तर', 75: 'पंच्याहत्तर', 76: 'शहात्तर', 77: 'सत्त्याहत्तर', 78: 'अठ्ठ्याहत्तर', 79: 'एकोणऐंशी', 80: 'ऐंशी',
  81: 'एकाऐंशी', 82: 'ब्याऐंशी', 83: 'त्र्याऐंशी', 84: 'चोऱ्याऐंशी', 85: 'पंच्याऐंशी', 86: 'शहाऐंशी', 87: 'सत्त्याऐंशी', 88: 'अठ्ठाऐंशी', 89: 'एकोणनव्वद', 90: 'नव्वद',
  91: 'एकाणनव्वद', 92: 'ब्याणनव्वद', 93: 'त्र्याणनव्वद', 94: 'चोऱ्याणनव्वद', 95: 'पंच्याणनव्वद', 96: 'शहाणनव्वद', 97: 'सत्याणनव्वद', 98: 'अठ्ठ्याणनव्वद', 99: 'नव्याण्णव'
};

function numberToMarathiWords(num: number): string {
  if (num === 0) return 'शून्य';
  
  let result = '';
  
  // Crores
  if (num >= 10000000) {
    const crore = Math.floor(num / 10000000);
    result += numberToMarathiWords(crore) + ' कोटी ';
    num %= 10000000;
  }
  
  // Lakhs
  if (num >= 100000) {
    const lakh = Math.floor(num / 100000);
    result += numberToMarathiWords(lakh) + ' lakh '; // 'लाख' is standard
    num %= 100000;
  }
  
  // Thousands
  if (num >= 1000) {
    const thousand = Math.floor(num / 1000);
    result += numberToMarathiWords(thousand) + ' हजार ';
    num %= 1000;
  }
  
  // Hundreds
  if (num >= 100) {
    const hundred = Math.floor(num / 100);
    if (hundred === 1 && num % 100 === 0) {
      result += 'शंभर';
    } else {
      result += MARATHI_NUMS[hundred] + 'शे ';
    }
    num %= 100;
  }
  
  // Remaining < 100
  if (num > 0) {
    result += MARATHI_NUMS[num];
  }
  
  // Clean up dual/English words if any, but since we map properly:
  return result.replace(/\blakh\b/g, 'लाख').replace(/\s+/g, ' ').trim();
}

export default function CashCalculator({ onGenerateQR }: CashCalculatorProps) {
  // Store note counts as an object supporting 200 as well
  const [counts, setCounts] = useState<Record<number, number>>({
    500: 0,
    200: 0,
    100: 0,
    50: 0,
    20: 0,
    10: 0
  });

  const [copied, setCopied] = useState(false);

  // Helper values and handlers declared early to avoid TDZ (temporal dead zone)
  const totalNotes = DENOMINATIONS.reduce((acc, d) => acc + (counts[d.value] || 0), 0);
  const grandTotal = DENOMINATIONS.reduce((acc, d) => acc + (d.value * (counts[d.value] || 0)), 0);

  const handleClearAll = () => {
    playOperatorSound();
    setCounts({
      500: 0,
      200: 0,
      100: 0,
      50: 0,
      20: 0,
      10: 0
    });
  };

  const handleTriggerPayment = () => {
    if (grandTotal <= 0) {
      playOperatorSound();
      alert('कृपया आधी नोटांची संख्या टाका! (Please enter some notes to calculate total)');
      return;
    }
    playChimeSound();
    onGenerateQR(grandTotal);
  };

  // Keyboard Shortcut Event Listener (Escape, Enter)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      
      if (e.key === 'Escape') {
        e.preventDefault();
        handleClearAll();
      } else if (e.key === 'Enter') {
        // If Enter is pressed and we aren't editing a button, trigger payment
        if (target && target.tagName !== 'BUTTON') {
          e.preventDefault();
          handleTriggerPayment();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [grandTotal]);

  const handleInputKeyDown = (denomValue: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    const currentIndex = DENOMINATIONS.findIndex(d => d.value === denomValue);
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      const nextDenom = DENOMINATIONS[currentIndex + 1];
      if (nextDenom) {
        const nextEl = document.getElementById(`denom-input-${nextDenom.value}`);
        nextEl?.focus();
        (nextEl as HTMLInputElement)?.select();
      }
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      const prevDenom = DENOMINATIONS[currentIndex - 1];
      if (prevDenom) {
        const prevEl = document.getElementById(`denom-input-${prevDenom.value}`);
        prevEl?.focus();
        (prevEl as HTMLInputElement)?.select();
      }
    }
  };

  const handleInputChange = (denom: number, valueString: string) => {
    // Only play soft tick/click on real changes
    playClickSound();
    const parsed = parseInt(valueString, 10);
    const finalValue = isNaN(parsed) || parsed < 0 ? 0 : parsed;
    setCounts(prev => ({
      ...prev,
      [denom]: finalValue
    }));
  };

  const handleCopySummary = () => {
    playOperatorSound();
    const now = new Date();
    const dateStr = now.toLocaleDateString('en-GB'); // e.g., 13/07/2026
    const timeStr = now.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', second: '2-digit', hour12: true }); // e.g., 12:18:25 PM

    let text = `🖥️ *दिप्स कॉम्पुटर्स*\n\n *कॅश मोजणी*\n`;
    text += `तारीख: ${dateStr} वेळ: ${timeStr}\n\n`;
    
    DENOMINATIONS.forEach(d => {
      const count = counts[d.value] || 0;
      if (count > 0) {
        text += `• ₹${d.value} x ${count} = ₹${d.value * count}\n`;
      }
    });
    
    text += `\n-------------------------\n`;
    text += `एकूण नोटा: *${totalNotes}*\n`;
    text += `एकूण कॅश रक्कम: *₹${grandTotal}/-*\n`;
    text += `अक्षरी रक्कम: *${grandTotal > 0 ? `${numberToMarathiWords(grandTotal)} रुपये` : 'शून्य रुपये'}*\n`;
    
    navigator.clipboard.writeText(text).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  return (
    <div className="flex-1 flex flex-col justify-between p-4 bg-[#0e1013]">
      <div className="flex-1 overflow-y-auto scrollbar-none">
        
        {/* Rounded Blue Top Banner header exactly like reference */}
        <div className="bg-gradient-to-r from-blue-500 to-sky-400 p-4 rounded-t-[28px] text-white flex items-center justify-center shadow-lg border-b border-blue-600/30">
          <h1 className="text-[15px] sm:text-[17px] font-black tracking-tight text-center font-sans whitespace-nowrap select-none">
            ₹ Cash Denomination Calculator
          </h1>
        </div>

        {/* Ledger Grid Header */}
        <div className="grid grid-cols-3 bg-[#4c97ff]/90 text-white font-sans font-bold text-xs border border-slate-800 text-center select-none">
          <div className="py-3 px-1 border-r border-slate-800 flex items-center justify-center">
            Denomination<br />(₹)
          </div>
          <div className="py-3 px-1 border-r border-slate-800 flex flex-col justify-center items-center leading-tight">
            <span>No. of</span>
            <span>Notes/Coins</span>
          </div>
          <div className="py-3 px-1 flex items-center justify-center">
            Subtotal (₹)
          </div>
        </div>

        {/* Ledger Grid Rows */}
        <div className="divide-y divide-slate-800/80 border-b border-l border-r border-slate-800">
          {DENOMINATIONS.map(denom => {
            const count = counts[denom.value] || 0;
            const subtotal = denom.value * count;

            return (
              <div
                key={denom.value}
                className="grid grid-cols-3 items-center py-2 px-1 bg-[#15191e]/60 hover:bg-[#15191e] transition-colors"
              >
                {/* Col 1: Denomination with Banknote emoji & value */}
                <div className="flex items-center justify-center gap-2 select-none">
                  <span className="text-xl">💵</span>
                  <span className="text-slate-100 font-extrabold text-sm tracking-wide">
                    ₹{denom.value}
                  </span>
                </div>

                {/* Col 2: Number of Notes interactive text-input box */}
                <div className="flex justify-center items-center">
                  <div className="relative">
                    <input
                      id={`denom-input-${denom.value}`}
                      type="tel"
                      pattern="[0-9]*"
                      inputMode="numeric"
                      value={count === 0 ? '' : count}
                      placeholder="0"
                      onChange={e => handleInputChange(denom.value, e.target.value)}
                      onKeyDown={e => handleInputKeyDown(denom.value, e)}
                      className="w-20 h-11 bg-[#1b2028] border border-slate-700/80 rounded-xl text-center font-bold text-slate-100 text-base focus:outline-none focus:border-blue-400 focus:ring-1 focus:ring-blue-400/20 transition-all shadow-inner"
                    />
                  </div>
                </div>

                {/* Col 3: Subtotal display */}
                <div className="text-center font-extrabold text-sm text-slate-200 font-mono">
                  ₹{subtotal.toLocaleString('en-IN')}
                </div>
              </div>
            );
          })}
        </div>

        {/* Marathi Words Conversion Box (replacing the old Clear All section) */}
        <div className="mt-4 mx-1">
          <div className="bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 rounded-2xl p-4 flex flex-col items-center justify-center text-center shadow-lg shadow-indigo-500/15 relative overflow-hidden text-white border border-white/10">
            {/* Decorative background elements */}
            <div className="absolute -right-6 -bottom-6 w-16 h-16 bg-white/10 rounded-full blur-md" />
            <div className="absolute -left-6 -top-6 w-16 h-16 bg-white/10 rounded-full blur-md" />
            
            <span className="text-[10px] font-black text-indigo-100 uppercase tracking-widest mb-1.5 flex items-center gap-1.5 select-none">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-350 animate-pulse" />
              अक्षरी रक्कम • Amount in Words
            </span>
            <span className="text-[15px] sm:text-[17px] font-black text-yellow-200 tracking-wide select-all drop-shadow-[0_1.5px_1.5px_rgba(0,0,0,0.3)]">
              {grandTotal > 0 ? `${numberToMarathiWords(grandTotal)} रुपये` : 'शून्य रुपये'}
            </span>
          </div>
        </div>


      </div>

      {/* Summary Dashboard and CTA Panel */}
      <div className="mt-4 pt-3.5 border-t border-slate-900/60 flex flex-col gap-3">
        <div className="grid grid-cols-2 gap-3">
          {/* Notes summary */}
          <div className="bg-gradient-to-br from-indigo-950/50 to-[#12161b] border border-indigo-500/30 p-3.5 rounded-2xl flex flex-col justify-center relative overflow-hidden shadow-md shadow-indigo-500/5">
            <div className="absolute top-0 right-0 w-8 h-8 bg-indigo-500/10 rounded-full blur-md pointer-events-none" />
            <span className="text-[10px] text-indigo-300 uppercase font-black tracking-wider select-none whitespace-nowrap">एकूण नोटा (Notes)</span>
            <span className="text-2xl font-mono font-black text-white mt-1 drop-shadow-[0_1px_1px_rgba(0,0,0,0.5)]">{totalNotes}</span>
          </div>

          {/* Grand total cash value */}
          <div className="bg-gradient-to-br from-emerald-950/50 to-[#12161b] border border-emerald-500/30 p-3.5 rounded-2xl flex flex-col justify-center relative overflow-hidden shadow-md shadow-emerald-500/5">
            <div className="absolute top-0 right-0 w-8 h-8 bg-emerald-500/10 rounded-full blur-md pointer-events-none" />
            <span className="text-[10px] text-emerald-300 uppercase font-black tracking-wider select-none whitespace-nowrap">एकूण रक्कम (Total)</span>
            <span className="text-2xl font-mono font-black text-emerald-400 mt-1 drop-shadow-[0_1px_1px_rgba(0,0,0,0.5)]">₹{grandTotal.toLocaleString('en-IN')}</span>
          </div>
        </div>

        {/* CTA Actions */}
        <div className="flex gap-2.5">
          {/* Copy Receipt summary info */}
          <button
            onClick={handleCopySummary}
            className="flex-1 bg-[#15191e] border border-slate-800 hover:border-slate-700 text-slate-300 py-3.5 px-4 rounded-2xl text-xs font-semibold active:scale-95 transition-all flex items-center justify-center gap-2 shadow-sm"
          >
            {copied ? (
              <>
                <Check className="w-4 h-4 text-emerald-400" />
                तपशील कॉपी झाले!
              </>
            ) : (
              <>
                <Copy className="w-4 h-4 text-slate-400" />
                तपशील कॉपी करा
              </>
            )}
          </button>

          {/* Generate UPI QR */}
          <button
            onClick={handleTriggerPayment}
            className="flex-1 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 font-bold py-3.5 px-4 rounded-2xl text-xs active:scale-95 transition-all flex items-center justify-center gap-1.5 shadow-md shadow-emerald-500/10"
          >
            <QrCode className="w-4 h-4 text-slate-950" />
            रक्कमेचा QR बनवा
          </button>
        </div>
      </div>
    </div>
  );
}
