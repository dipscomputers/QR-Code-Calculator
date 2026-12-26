/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import MobileFrame from './components/MobileFrame';
import Calculator from './components/Calculator';
import CashCalculator from './components/CashCalculator';
import PaymentQR from './components/PaymentQR';
import PaymentSuccess from './components/PaymentSuccess';
import PaymentExpired from './components/PaymentExpired';
import { AppScreen } from './types';
import { QrCode, Banknote } from 'lucide-react';
import { playClickSound, playOperatorSound } from './utils/audio';

export default function App() {
  const [screen, setScreen] = useState<AppScreen>('calculator');
  const [amount, setAmount] = useState<number>(0);
  const [activeTab, setActiveTab] = useState<'upi' | 'cash'>('upi');

  // Router logic to select appropriate header title
  const getHeaderTitle = (): string => {
    switch (screen) {
      case 'calculator':
        return '';
      case 'payment_qr':
        return 'UPI QR पेमेंट (Pay Merchant)';
      case 'success':
        return 'पेमेंट यशस्वी झाले! (Success)';
      case 'expired':
        return 'QR कालबाह्य (Expired)';
      default:
        return 'UPI Payment POS';
    }
  };

  const handleGenerateQR = (calculatedAmount: number) => {
    setAmount(calculatedAmount);
    setScreen('payment_qr');
  };

  const handlePaymentSuccess = () => {
    setScreen('success');
  };

  const handleTimeout = () => {
    setScreen('expired');
  };

  const handleReset = () => {
    setAmount(0);
    setScreen('calculator');
  };

  const handleBackToCalculator = () => {
    setScreen('calculator');
  };

  // Global Reset Key listener (Escape)
  useEffect(() => {
    const handleGlobalKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)) {
        return;
      }
      
      if (e.key === 'Escape') {
        if (screen !== 'calculator') {
          e.preventDefault();
          playOperatorSound();
          handleReset();
        }
      }
    };
    
    window.addEventListener('keydown', handleGlobalKeyDown);
    return () => {
      window.removeEventListener('keydown', handleGlobalKeyDown);
    };
  }, [screen]);

  // Global Tab Switching Key listener (F2, Alt+1, Alt+2, Arrow keys when not focused in input)
  useEffect(() => {
    const handleTabKeyDown = (e: KeyboardEvent) => {
      if (screen !== 'calculator') return;

      const target = e.target as HTMLElement;
      const isInputFocused = target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable);

      // F2 to toggle active tab (works anywhere on calculator screen)
      if (e.key === 'F2') {
        e.preventDefault();
        playClickSound();
        setActiveTab(prev => prev === 'upi' ? 'cash' : 'upi');
        return;
      }

      // Alt + 1 or Alt + 2
      if (e.altKey && e.key === '1') {
        e.preventDefault();
        playClickSound();
        setActiveTab('upi');
        return;
      }
      if (e.altKey && e.key === '2') {
        e.preventDefault();
        playClickSound();
        setActiveTab('cash');
        return;
      }

      // Left/Right Arrow keys to switch tabs (only when NOT focused in text inputs)
      if (!isInputFocused) {
        if (e.key === 'ArrowLeft') {
          e.preventDefault();
          playClickSound();
          setActiveTab('upi');
        } else if (e.key === 'ArrowRight') {
          e.preventDefault();
          playClickSound();
          setActiveTab('cash');
        }
      }
    };

    window.addEventListener('keydown', handleTabKeyDown);
    return () => {
      window.removeEventListener('keydown', handleTabKeyDown);
    };
  }, [screen]);

  return (
    <MobileFrame
      title={getHeaderTitle()}
      onReset={handleReset}
      showBackButton={screen !== 'calculator'}
      onBack={handleBackToCalculator}
    >
      {screen === 'calculator' && (
        <div className="flex-1 flex flex-col justify-between">
          {/* Dashboard Tab Selector */}
          <div className="px-5 pt-4 flex flex-col gap-2 bg-slate-950 shrink-0">
            <div className="flex items-center justify-between">
              <h2 className="text-xs font-display font-black text-slate-300 uppercase tracking-wider">
                DIPs Computers POS
              </h2>
              <div className="flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-slate-900 border border-slate-800/80">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                <span className="text-[9px] font-mono font-bold text-slate-400 uppercase tracking-widest">Live</span>
              </div>
            </div>

            {/* Sliding Tab selector */}
            <div className="relative flex p-1 bg-slate-900 border border-slate-800/80 rounded-2xl select-none">
              <button
                onClick={() => {
                  playClickSound();
                  setActiveTab('upi');
                }}
                className={`flex-1 py-2.5 rounded-xl text-xs font-bold transition-all duration-200 flex items-center justify-center gap-1.5 z-10 ${
                  activeTab === 'upi' ? 'text-slate-950 font-extrabold' : 'text-slate-400 hover:text-slate-200'
                }`}
                id="tab-select-upi"
              >
                <QrCode className="w-3.5 h-3.5" />
                UPI क्युआर (UPI QR)
              </button>
              
              <button
                onClick={() => {
                  playClickSound();
                  setActiveTab('cash');
                }}
                className={`flex-1 py-2.5 rounded-xl text-xs font-bold transition-all duration-200 flex items-center justify-center gap-1.5 z-10 ${
                  activeTab === 'cash' ? 'text-slate-950 font-extrabold' : 'text-slate-400 hover:text-slate-200'
                }`}
                id="tab-select-cash"
              >
                <Banknote className="w-3.5 h-3.5" />
                कॅश मोजणी (Cash)
              </button>

              {/* Sliding Background indicator */}
              <div
                className={`absolute top-1 bottom-1 left-1 w-[calc(50%-4px)] bg-gradient-to-r from-emerald-400 to-teal-400 rounded-xl transition-all duration-300 ease-out ${
                  activeTab === 'cash' ? 'translate-x-full' : 'translate-x-0'
                }`}
              />
            </div>

          </div>

          {/* Render Active View */}
          {activeTab === 'upi' ? (
            <Calculator onGenerateQR={handleGenerateQR} />
          ) : (
            <CashCalculator onGenerateQR={handleGenerateQR} />
          )}
        </div>
      )}

      {screen === 'payment_qr' && (
        <PaymentQR
          amount={amount}
          onPaymentSuccess={handlePaymentSuccess}
          onTimeout={handleTimeout}
          onCancel={handleBackToCalculator}
        />
      )}

      {screen === 'success' && (
        <PaymentSuccess 
          amount={amount} 
          onReset={handleReset} 
        />
      )}

      {screen === 'expired' && (
        <PaymentExpired 
          amount={amount} 
          onReset={handleReset} 
        />
      )}
    </MobileFrame>
  );
}
