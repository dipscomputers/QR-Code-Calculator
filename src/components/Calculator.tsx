/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Delete, Plus, Minus, X, Percent, Check, Sparkles } from 'lucide-react';
import { playClickSound, playOperatorSound, playChimeSound } from '../utils/audio';

interface CalculatorProps {
  onGenerateQR: (amount: number) => void;
}

export default function Calculator({ onGenerateQR }: CalculatorProps) {
  const [display, setDisplay] = useState('0');
  const [equation, setEquation] = useState('');
  const [isNewNumber, setIsNewNumber] = useState(true);

  // Parse and safely evaluate equation logic
  const handleNumber = (num: string) => {
    playClickSound();
    if (display === '0' || isNewNumber) {
      setDisplay(num);
      setIsNewNumber(false);
    } else {
      setDisplay(display + num);
    }
  };

  const handleDecimal = () => {
    playClickSound();
    if (isNewNumber) {
      setDisplay('0.');
      setIsNewNumber(false);
      return;
    }
    if (!display.includes('.')) {
      setDisplay(display + '.');
    }
  };

  const handleClear = () => {
    playOperatorSound();
    setDisplay('0');
    setEquation('');
    setIsNewNumber(true);
  };

  const handleDelete = () => {
    playOperatorSound();
    if (display.length > 1) {
      setDisplay(display.slice(0, -1));
    } else {
      setDisplay('0');
      setIsNewNumber(true);
    }
  };

  const handleOperator = (op: string) => {
    playOperatorSound();
    const currentVal = parseFloat(display);
    if (isNaN(currentVal)) return;

    if (equation && !isNewNumber) {
      // Calculate previous result first
      const result = calculateResult();
      setEquation(`${result} ${op} `);
      setDisplay(result.toString());
    } else {
      setEquation(`${currentVal} ${op} `);
    }
    setIsNewNumber(true);
  };

  const handlePercentage = () => {
    playOperatorSound();
    const val = parseFloat(display);
    if (isNaN(val)) return;
    setDisplay((val / 100).toString());
    setIsNewNumber(true);
  };

  const calculateResult = (): number => {
    if (!equation) return parseFloat(display);

    const parts = equation.trim().split(' ');
    const prev = parseFloat(parts[0]);
    const op = parts[1];
    const current = parseFloat(display);

    if (isNaN(prev) || isNaN(current)) return parseFloat(display);

    let result = 0;
    switch (op) {
      case '+': result = prev + current; break;
      case '-': result = prev - current; break;
      case '×': result = prev * current; break;
      case '÷': 
        if (current === 0) {
          alert("Cannot divide by zero");
          return 0;
        }
        result = prev / current; 
        break;
      default: result = current;
    }
    // Limit precision
    return Math.round(result * 100) / 100;
  };

  const handleEquals = () => {
    playOperatorSound();
    if (!equation) return;
    const finalVal = calculateResult();
    setDisplay(finalVal.toString());
    setEquation('');
    setIsNewNumber(true);
  };

  const handleQuickAdd = (addVal: number) => {
    playClickSound();
    const currentVal = parseFloat(display) || 0;
    const newVal = currentVal + addVal;
    setDisplay(newVal.toString());
    setIsNewNumber(true);
  };

  const handleTriggerPayment = () => {
    playChimeSound();
    let finalAmount = parseFloat(display);
    if (equation) {
      finalAmount = calculateResult();
      setDisplay(finalAmount.toString());
      setEquation('');
    }

    if (isNaN(finalAmount) || finalAmount <= 0) {
      alert("कृपया योग्य रक्कम टाका! (Amount must be greater than 0)");
      return;
    }
    onGenerateQR(finalAmount);
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Ignore keypresses inside text inputs or textareas
      const target = e.target as HTMLElement;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)) {
        return;
      }

      const key = e.key;

      if (/[0-9]/.test(key)) {
        e.preventDefault();
        handleNumber(key);
      } else if (key === '.') {
        e.preventDefault();
        handleDecimal();
      } else if (key === '+') {
        e.preventDefault();
        handleOperator('+');
      } else if (key === '-') {
        e.preventDefault();
        handleOperator('-');
      } else if (key === '*' || key === 'x' || key === 'X') {
        e.preventDefault();
        handleOperator('×');
      } else if (key === '/') {
        e.preventDefault();
        handleOperator('÷');
      } else if (key === '%') {
        e.preventDefault();
        handlePercentage();
      } else if (key === '=' || key === 'Enter') {
        e.preventDefault();
        if (equation) {
          handleEquals();
        } else {
          handleTriggerPayment();
        }
      } else if (key === 'Backspace') {
        e.preventDefault();
        handleDelete();
      } else if (key === 'Escape' || key === 'c' || key === 'C') {
        e.preventDefault();
        handleClear();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [display, equation, isNewNumber]);

  return (
    <div className="flex-1 flex flex-col justify-between p-5 bg-slate-950">
      {/* Screen Display Area */}
      <div className="flex flex-col items-end justify-end py-6 px-3 bg-slate-900/40 rounded-3xl border border-slate-900/50 mb-4 shadow-inner min-h-[120px]">
        {/* Expression */}
        <div className="text-xs font-mono text-slate-400 h-6 select-all tracking-wider">
          {equation} {!isNewNumber && equation ? display : ''}
        </div>
        {/* Glowing Main Output */}
        <div className="text-4xl md:text-5xl font-display font-bold text-slate-100 mt-2 select-all flex items-baseline gap-1 break-all overflow-x-auto w-full text-right justify-end scrollbar-none">
          <span className="text-2xl text-emerald-500 font-medium">₹</span>
          <span>{display}</span>
        </div>
      </div>



      {/* Calculator Pad Grid */}
      <div className="grid grid-cols-4 gap-3 mb-4">
        {/* Row 1: C, DEL, %, ÷ */}
        <button
          onClick={handleClear}
          className="aspect-square rounded-2xl bg-rose-500/10 border border-rose-500/20 text-rose-400 font-bold hover:bg-rose-500/20 active:scale-95 transition-all text-lg"
          id="btn-calc-clear"
        >
          C
        </button>
        <button
          onClick={handleDelete}
          className="aspect-square rounded-2xl bg-slate-900 border border-slate-800 text-slate-300 hover:bg-slate-800 active:scale-95 transition-all flex items-center justify-center"
          id="btn-calc-del"
        >
          <Delete className="w-5 h-5 text-slate-400" />
        </button>
        <button
          onClick={handlePercentage}
          className="aspect-square rounded-2xl bg-slate-900 border border-slate-800 text-slate-300 hover:bg-slate-800 active:scale-95 transition-all flex items-center justify-center"
          id="btn-calc-pct"
        >
          <Percent className="w-4 h-4 text-slate-400" />
        </button>
        <button
          onClick={() => handleOperator('÷')}
          className="aspect-square rounded-2xl bg-slate-800 border border-slate-700 text-emerald-400 font-bold hover:bg-slate-700 active:scale-95 transition-all text-xl flex items-center justify-center"
          id="btn-calc-div"
        >
          ÷
        </button>

        {/* Row 2: 7, 8, 9, * */}
        <button
          onClick={() => handleNumber('7')}
          className="aspect-square rounded-2xl bg-slate-900/60 border border-slate-900 text-slate-200 font-semibold hover:bg-slate-800 active:scale-95 transition-all text-lg"
          id="btn-calc-7"
        >
          7
        </button>
        <button
          onClick={() => handleNumber('8')}
          className="aspect-square rounded-2xl bg-slate-900/60 border border-slate-900 text-slate-200 font-semibold hover:bg-slate-800 active:scale-95 transition-all text-lg"
          id="btn-calc-8"
        >
          8
        </button>
        <button
          onClick={() => handleNumber('9')}
          className="aspect-square rounded-2xl bg-slate-900/60 border border-slate-900 text-slate-200 font-semibold hover:bg-slate-800 active:scale-95 transition-all text-lg"
          id="btn-calc-9"
        >
          9
        </button>
        <button
          onClick={() => handleOperator('×')}
          className="aspect-square rounded-2xl bg-slate-800 border border-slate-700 text-emerald-400 font-semibold hover:bg-slate-700 active:scale-95 transition-all flex items-center justify-center"
          id="btn-calc-mul"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Row 3: 4, 5, 6, - */}
        <button
          onClick={() => handleNumber('4')}
          className="aspect-square rounded-2xl bg-slate-900/60 border border-slate-900 text-slate-200 font-semibold hover:bg-slate-800 active:scale-95 transition-all text-lg"
          id="btn-calc-4"
        >
          4
        </button>
        <button
          onClick={() => handleNumber('5')}
          className="aspect-square rounded-2xl bg-slate-900/60 border border-slate-900 text-slate-200 font-semibold hover:bg-slate-800 active:scale-95 transition-all text-lg"
          id="btn-calc-5"
        >
          5
        </button>
        <button
          onClick={() => handleNumber('6')}
          className="aspect-square rounded-2xl bg-slate-900/60 border border-slate-900 text-slate-200 font-semibold hover:bg-slate-800 active:scale-95 transition-all text-lg"
          id="btn-calc-6"
        >
          6
        </button>
        <button
          onClick={() => handleOperator('-')}
          className="aspect-square rounded-2xl bg-slate-800 border border-slate-700 text-emerald-400 font-semibold hover:bg-slate-700 active:scale-95 transition-all flex items-center justify-center"
          id="btn-calc-sub"
        >
          <Minus className="w-4 h-4" />
        </button>

        {/* Row 4: 1, 2, 3, + */}
        <button
          onClick={() => handleNumber('1')}
          className="aspect-square rounded-2xl bg-slate-900/60 border border-slate-900 text-slate-200 font-semibold hover:bg-slate-800 active:scale-95 transition-all text-lg"
          id="btn-calc-1"
        >
          1
        </button>
        <button
          onClick={() => handleNumber('2')}
          className="aspect-square rounded-2xl bg-slate-900/60 border border-slate-900 text-slate-200 font-semibold hover:bg-slate-800 active:scale-95 transition-all text-lg"
          id="btn-calc-2"
        >
          2
        </button>
        <button
          onClick={() => handleNumber('3')}
          className="aspect-square rounded-2xl bg-slate-900/60 border border-slate-900 text-slate-200 font-semibold hover:bg-slate-800 active:scale-95 transition-all text-lg"
          id="btn-calc-3"
        >
          3
        </button>
        <button
          onClick={() => handleOperator('+')}
          className="aspect-square rounded-2xl bg-slate-800 border border-slate-700 text-emerald-400 font-semibold hover:bg-slate-700 active:scale-95 transition-all flex items-center justify-center"
          id="btn-calc-add"
        >
          <Plus className="w-4 h-4" />
        </button>

        {/* Row 5: 0, ., = */}
        <button
          onClick={() => handleNumber('0')}
          className="col-span-2 rounded-2xl bg-slate-900/60 border border-slate-900 text-slate-200 font-semibold hover:bg-slate-800 active:scale-95 transition-all text-lg"
          id="btn-calc-0"
        >
          0
        </button>
        <button
          onClick={handleDecimal}
          className="aspect-square rounded-2xl bg-slate-900/60 border border-slate-900 text-slate-200 font-semibold hover:bg-slate-800 active:scale-95 transition-all text-lg"
          id="btn-calc-dot"
        >
          .
        </button>
        <button
          onClick={handleEquals}
          className="aspect-square rounded-2xl bg-blue-600/20 border border-blue-500/40 text-blue-400 font-bold hover:bg-blue-600/30 active:scale-95 transition-all text-xl"
          id="btn-calc-eq"
        >
          =
        </button>
      </div>

      {/* Primary Pay QR Action Button */}
      <motion.button
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        onClick={handleTriggerPayment}
        className="w-full bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 font-display font-bold py-4 px-6 rounded-2xl shadow-lg shadow-emerald-500/15 flex items-center justify-center gap-2 text-base transition-all duration-300"
        id="btn-generate-qr-main"
      >
        <Check className="w-5 h-5 stroke-[2.5]" />
        QR कोड तयार करा (Generate QR)
      </motion.button>
    </div>
  );
}
