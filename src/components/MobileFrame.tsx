/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { ArrowLeft, RefreshCw } from 'lucide-react';
import { playClickSound, playOperatorSound } from '../utils/audio';

interface MobileFrameProps {
  children: React.ReactNode;
  onReset?: () => void;
  showBackButton?: boolean;
  onBack?: () => void;
  title?: string;
}

export default function MobileFrame({
  children,
  onReset,
  showBackButton = false,
  onBack,
  title = 'UPI Smart POS'
}: MobileFrameProps) {
  return (
    // Outer page wrapper - fills the entire browser screen on desktops, centers the phone shell
    <div className="min-h-screen w-full bg-[#0a0f1d] text-slate-100 flex items-center justify-center p-0 md:p-6 relative overflow-hidden select-none bg-[radial-gradient(ellipse_at_top,rgba(59,130,246,0.12),transparent_60%)]">
      {/* Decorative desktop-only background decorations */}
      <div className="absolute top-0 left-0 w-full h-full pointer-events-none hidden md:block z-0">
        <div className="absolute top-8 left-8 text-slate-400 font-display font-black text-sm tracking-widest uppercase">
          DIPs Computers
        </div>
        <div className="absolute top-14 left-8 text-slate-500 font-mono text-[10px] tracking-wider uppercase">
          Smart POS Terminal • Live Simulator
        </div>
        <div className="absolute bottom-8 left-8 text-slate-500 font-mono text-[10px]">
          Best viewed in mobile-aspect preview
        </div>
        <div className="absolute bottom-8 right-8 flex items-center gap-2 bg-slate-900/60 border border-slate-800 px-3 py-1.5 rounded-xl">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          <span className="text-[10px] font-mono font-bold text-slate-300 uppercase tracking-wider">POS Connected</span>
        </div>
        {/* Large atmospheric blurs */}
        <div className="absolute -top-32 -left-32 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl" />
        <div className="absolute -bottom-32 -right-32 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl" />
      </div>

      {/* The Smartphone Container - seamlessly scales to 100% viewport on mobile */}
      <div className="w-full h-screen md:h-[840px] md:max-h-[92vh] md:w-[390px] md:rounded-[42px] md:border-[10px] md:border-slate-800 md:shadow-[0_25px_60px_rgba(0,0,0,0.85)] bg-slate-950 flex flex-col relative overflow-hidden border-none md:ring-1 md:ring-slate-700/50 z-20">
        
        {/* Dynamic Nav Header - Simple, clean, non-duplicated */}
        {(!showBackButton && !title) ? null : (
          <header className="h-14 bg-slate-900/90 backdrop-blur-md border-b border-slate-800/50 px-4 flex items-center justify-between shrink-0 z-30">
            <div className="w-10">
              {showBackButton && onBack && (
                <button 
                  onClick={() => {
                    playClickSound();
                    onBack();
                  }}
                  className="w-9 h-9 flex items-center justify-center rounded-xl bg-slate-800/60 text-slate-200 active:scale-90 hover:bg-slate-800 transition-all"
                  id="btn-back-nav"
                >
                  <ArrowLeft className="w-5 h-5" />
                </button>
              )}
            </div>
            
            <h1 className="text-xs font-display font-black text-slate-100 tracking-wider uppercase max-w-[200px] truncate">
              {title}
            </h1>

            <div className="w-10 flex justify-end">
              {onReset && (
                <button 
                  onClick={() => {
                    playOperatorSound();
                    onReset();
                  }}
                  className="w-9 h-9 flex items-center justify-center rounded-xl bg-slate-800/60 text-slate-300 active:scale-90 active:rotate-180 hover:bg-slate-800 transition-all duration-300"
                  id="btn-reset-nav"
                  title="Reset POS"
                >
                  <RefreshCw className="w-4 h-4" />
                </button>
              )}
            </div>
          </header>
        )}

        {/* Screen Content Wrapper - occupies remaining viewport with inner scroll container */}
        <main className="flex-1 flex flex-col relative z-10 overflow-hidden">
          {/* Inner ambient blurs */}
          <div className="absolute top-1/4 left-1/4 w-60 h-60 bg-emerald-500/5 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute bottom-1/4 right-1/4 w-60 h-60 bg-blue-500/5 rounded-full blur-3xl pointer-events-none" />

          {/* Full Scroll container containing children */}
          <div className="flex-1 flex flex-col overflow-y-auto scrollbar-none relative z-10">
            {children}
          </div>
        </main>

        {/* Simulated Home Indicator bar (Desktop only) */}
        <div className="hidden md:flex h-4 bg-slate-950 items-center justify-center shrink-0 z-40 select-none">
          <div className="w-28 h-1 bg-slate-700 rounded-full" />
        </div>
      </div>
    </div>
  );
}
