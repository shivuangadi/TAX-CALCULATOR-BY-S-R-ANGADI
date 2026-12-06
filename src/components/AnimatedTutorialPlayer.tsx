import React, { useCallback, useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ArrowRight,
  CheckCircle2,
  Download,
  FileSpreadsheet,
  FileText,
  Layers,
  Loader2,
  MousePointerClick,
  Pause,
  Play,
  RotateCcw,
  Save,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  TUTORIAL_VIDEOS,
  type TutorialSceneType,
  type TutorialSlide,
  type TutorialVideoId,
} from '../data/tutorialVideos';
import { fetchSlideTtsAudioUrl } from '../services/assistantService';
import type { ModuleId } from '../types';

interface AnimatedTutorialPlayerProps {
  initialVideoId?: TutorialVideoId;
  initialLanguage: 'kn' | 'en';
  onNavigateModule?: (id: ModuleId) => void;
}

type PaceOption = 'slow' | 'normal' | 'fast';

const PACE_CONFIG: Record<PaceOption, { audioRate: number; speechRate: number; labelKn: string; labelEn: string }> = {
  slow: { audioRate: 0.86, speechRate: 0.8, labelKn: 'ನಿಧಾನ', labelEn: 'Slow' },
  normal: { audioRate: 0.96, speechRate: 0.9, labelKn: 'ಸಾಮಾನ್ಯ (Indian)', labelEn: 'Indian Normal' },
  fast: { audioRate: 1.08, speechRate: 1.04, labelKn: 'ವೇಗ', labelEn: 'Fast' },
};

function pickIndianBrowserVoice(lang: 'kn' | 'en'): SpeechSynthesisVoice | null {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null;
  const voices = window.speechSynthesis.getVoices();
  if (!voices.length) return null;

  if (lang === 'kn') {
    return (
      voices.find((v) => v.lang.toLowerCase() === 'kn-in') ||
      voices.find((v) => v.lang.toLowerCase().startsWith('kn')) ||
      voices.find((v) => v.name.toLowerCase().includes('kannada')) ||
      voices.find((v) => v.lang.toLowerCase() === 'en-in') ||
      null
    );
  }
  return (
    voices.find((v) => v.lang.toLowerCase() === 'en-in') ||
    voices.find((v) => v.name.toLowerCase().includes('india')) ||
    voices.find((v) => v.lang.toLowerCase().startsWith('en')) ||
    null
  );
}

/**
 * Animated visual mockups mirroring the exact real Tax Calculator app screens for each slide.
 */
const AnimatedSlideCanvas: React.FC<{
  scene: TutorialSceneType;
  isKn: boolean;
}> = ({ scene, isKn }) => {
  switch (scene) {
    case 'salary_header':
      return (
        <div className="w-full max-w-md mx-auto bg-white rounded-xl border border-slate-200 p-3.5 shadow-md text-slate-900 space-y-2.5">
          <div className="flex items-center justify-between border-b border-slate-100 pb-2">
            <span className="text-[11px] font-bold text-[#0F2942] flex items-center gap-1.5">
              <FileSpreadsheet className="w-3.5 h-3.5 text-amber-600" />
              {isKn ? 'ನೌಕರರ ವಿವರಗಳು (Employee Header)' : 'Employee Particulars Header'}
            </span>
            <span className="text-[10px] font-mono-tabular bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded font-semibold">
              FY 2026-27
            </span>
          </div>
          <div className="grid grid-cols-2 gap-2 text-[11px]">
            {[
              { label: 'KGID No.', val: '1234567', delay: 0.15 },
              { label: 'Employee Name', val: 'S. R. ANGADI', delay: 0.45 },
              { label: 'Designation', val: 'Asst. Teacher', delay: 0.75 },
              { label: 'PAN Card', val: 'ABCDE1234F', delay: 1.05 },
            ].map((field) => (
              <motion.div
                key={field.label}
                initial={{ opacity: 0.35, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: field.delay, duration: 0.4 }}
                className="rounded-lg border border-sky-200 bg-sky-50/60 px-2.5 py-1.5"
              >
                <p className="text-[9px] text-slate-500 font-semibold">{field.label}</p>
                <p className="font-mono-tabular font-bold text-[#0F2942] text-[11px] mt-0.5">
                  {field.val}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      );

    case 'salary_basic_7th_pay':
      return (
        <div className="w-full max-w-md mx-auto bg-white rounded-xl border border-slate-200 p-3.5 shadow-md text-slate-900 space-y-2.5">
          <div className="grid grid-cols-3 gap-2 text-[11px]">
            <motion.div
              initial={{ scale: 0.95 }}
              animate={{ scale: [0.95, 1.03, 1] }}
              transition={{ duration: 0.8 }}
              className="rounded-lg border-2 border-[#0F2942] bg-blue-50/70 p-2"
            >
              <p className="text-[9px] text-slate-600 font-semibold">Starting Basic</p>
              <p className="font-mono-tabular font-bold text-[#0F2942] text-sm mt-0.5">₹54,175</p>
            </motion.div>
            <motion.div
              initial={{ opacity: 0.3 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5 }}
              className="rounded-lg border border-slate-300 bg-slate-50 p-2"
            >
              <p className="text-[9px] text-slate-600 font-semibold">Increment Month</p>
              <p className="font-bold text-slate-900 text-xs mt-1">Jul (ಜುಲೈ)</p>
            </motion.div>
            <motion.div
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.9, duration: 0.45 }}
              className="rounded-lg border-2 border-emerald-500 bg-emerald-50 p-2"
            >
              <p className="text-[9px] text-emerald-800 font-bold">Auto 7th Pay</p>
              <p className="font-mono-tabular font-bold text-emerald-900 text-sm mt-0.5">+₹1,375</p>
            </motion.div>
          </div>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.25 }}
            className="rounded-lg bg-emerald-50 border border-emerald-200 px-3 py-2 flex items-center justify-between text-[11px]"
          >
            <span className="font-semibold text-emerald-950">G.O. FD 21 SRP 2024 (92 Stages)</span>
            <span className="font-mono-tabular font-bold text-[#0F2942]">
              ₹54,175 → ₹55,550
            </span>
          </motion.div>
        </div>
      );

    case 'salary_hra_da':
      return (
        <div className="w-full max-w-md mx-auto bg-white rounded-xl border border-slate-200 p-3.5 shadow-md text-slate-900 space-y-2.5">
          <div className="flex items-center gap-1.5">
            {['C: 7.5%', 'B: 15%', 'A: 20%'].map((slab, idx) => (
              <motion.div
                key={slab}
                animate={idx === 1 ? { scale: [1, 1.06, 1] } : {}}
                transition={{ duration: 1.2, repeat: Infinity, repeatDelay: 1.4 }}
                className={`flex-1 text-center py-1.5 rounded-lg text-[11px] font-bold border ${
                  idx === 1
                    ? 'bg-[#0F2942] text-white border-[#0F2942]'
                    : 'bg-slate-50 text-slate-700 border-slate-200'
                }`}
              >
                HRA {slab}
              </motion.div>
            ))}
          </div>
          <div className="grid grid-cols-3 gap-2 text-[10px] font-mono-tabular">
            <motion.div
              initial={{ opacity: 0.4 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3 }}
              className="rounded-lg bg-amber-50 border border-amber-200 p-2 text-center"
            >
              <p className="text-slate-600 font-sans">Start DA</p>
              <p className="font-bold text-sm text-amber-950">14.25%</p>
            </motion.div>
            <motion.div
              initial={{ opacity: 0.4 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.7 }}
              className="rounded-lg bg-amber-50 border border-amber-200 p-2 text-center"
            >
              <p className="text-slate-600 font-sans">DA-1 (Jan)</p>
              <p className="font-bold text-sm text-amber-950">+1.5% → 15.75%</p>
            </motion.div>
            <motion.div
              initial={{ opacity: 0.4 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 1.1 }}
              className="rounded-lg bg-amber-50 border border-amber-200 p-2 text-center"
            >
              <p className="text-slate-600 font-sans">DA-2 (Jun)</p>
              <p className="font-bold text-sm text-amber-950">+2.25% → 18%</p>
            </motion.div>
          </div>
          <p className="text-[10px] text-center font-semibold text-sky-900 bg-sky-50 border border-sky-200 rounded-lg py-1">
            {isKn
              ? '⇄ ವರ್ಗಾವಣೆ (Transfer Zone) & DA-Arr-I / II ಸ್ವಯಂಚಾಲಿತ ಲೆಕ್ಕಾಚಾರ'
              : '⇄ Mid-Year Transfer Zone & DA-Arr-I / II Auto-Calculated'}
          </p>
        </div>
      );

    case 'salary_deductions_el':
      return (
        <div className="w-full max-w-md mx-auto bg-white rounded-xl border border-slate-200 p-3.5 shadow-md text-slate-900 space-y-2.5">
          <div className="grid grid-cols-3 gap-1.5 text-[10px] font-mono-tabular">
            {[
              { k: 'NPS 10%', v: 'Auto ½-up', c: 'bg-indigo-50 border-indigo-200 text-indigo-950' },
              { k: 'EGIS', v: '₹480', c: 'bg-slate-50 border-slate-200 text-slate-900' },
              { k: 'PT', v: '₹200', c: 'bg-slate-50 border-slate-200 text-slate-900' },
              { k: 'LIC', v: '₹5,000', c: 'bg-slate-50 border-slate-200 text-slate-900' },
              { k: 'KGID', v: '₹5,000', c: 'bg-slate-50 border-slate-200 text-slate-900' },
              { k: 'KGID LOAN', v: '₹2,500', c: 'bg-slate-50 border-slate-200 text-slate-900' },
            ].map((item, i) => (
              <motion.div
                key={item.k}
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.15 }}
                className={`rounded-lg border px-2 py-1.5 ${item.c}`}
              >
                <p className="text-[9px] font-sans font-semibold opacity-75">{item.k}</p>
                <p className="font-bold text-[11px]">{item.v}</p>
              </motion.div>
            ))}
          </div>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.0 }}
            className="rounded-lg bg-emerald-50 border border-emerald-200 px-3 py-1.5 flex items-center justify-between text-[10px]"
          >
            <span className="font-bold text-emerald-950">EL Encashment (15 Days)</span>
            <span className="font-mono-tabular font-semibold text-emerald-800">
              Basic/2 + DA/2 + HRA/2 · Ded: ₹0
            </span>
          </motion.div>
        </div>
      );

    case 'salary_apply_table':
      return (
        <div className="w-full max-w-md mx-auto bg-white rounded-xl border border-slate-200 p-3 shadow-md text-slate-900 space-y-2.5">
          <div className="flex justify-center relative">
            <motion.div
              animate={{ scale: [1, 0.94, 1.04, 1] }}
              transition={{ duration: 1.6, repeat: Infinity, repeatDelay: 0.8 }}
              className="px-4 py-2 rounded-xl bg-[#0F2942] text-white text-xs font-bold shadow-sm inline-flex items-center gap-2"
            >
              <CheckCircle2 className="w-4 h-4 text-amber-300" />
              {isKn ? 'ವೇತನ ಪಟ್ಟಿಗೆ ಅನ್ವಯಿಸಿ (Apply)' : 'Apply to Annual Salary Sheet'}
            </motion.div>
            <motion.div
              animate={{ x: [18, 0, 0], y: [14, 2, 2] }}
              transition={{ duration: 1.6, repeat: Infinity, repeatDelay: 0.8 }}
              className="absolute right-8 -bottom-2 text-amber-600"
            >
              <MousePointerClick className="w-5 h-5" />
            </motion.div>
          </div>
          <div className="rounded-lg border border-slate-200 overflow-hidden text-[10px] font-mono-tabular">
            <div className="grid grid-cols-4 bg-[#0F2942] text-white font-sans font-bold px-2 py-1">
              <span>Month</span>
              <span className="text-right">Basic</span>
              <span className="text-right text-amber-300">Gross</span>
              <span className="text-right text-emerald-300">Net Pay</span>
            </div>
            {[
              { m: 'Mar-26', b: '54,175', g: '70,021', n: '51,480' },
              { m: 'Jul-26 (+Inc)', b: '55,550', g: '72,632', n: '53,890' },
              { m: 'DA-Arr-I & II', b: '—', g: '11,840', n: '10,656' },
              { m: 'Total (16 Rows)', b: '6,61,100', g: '8,96,420', n: '6,72,180', total: true },
            ].map((r, i) => (
              <motion.div
                key={r.m}
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.35 + i * 0.25 }}
                className={`grid grid-cols-4 px-2 py-1 border-t border-slate-100 ${
                  r.total ? 'bg-amber-100 font-bold' : ''
                }`}
              >
                <span className="font-sans font-semibold">{r.m}</span>
                <span className="text-right">{r.b}</span>
                <span className="text-right font-bold">{r.g}</span>
                <span className="text-right font-bold text-emerald-800">{r.n}</span>
              </motion.div>
            ))}
          </div>
        </div>
      );

    case 'salary_save_pdf':
      return (
        <div className="w-full max-w-md mx-auto bg-white rounded-xl border border-slate-200 p-4 shadow-md text-slate-900 space-y-3">
          <div className="flex flex-wrap justify-center gap-2.5">
            <motion.div
              animate={{ scale: [1, 1.05, 1] }}
              transition={{ duration: 1.5, repeat: Infinity }}
              className="px-3.5 py-2 rounded-xl bg-teal-50 border border-teal-600 text-teal-900 text-xs font-bold inline-flex items-center gap-1.5"
            >
              <Save className="w-3.5 h-3.5" />
              {isKn ? 'ಎಲ್ಲಾ ಮಾಹಿತಿ ಉಳಿಸಿ' : 'Save All Data'}
            </motion.div>
            <motion.div
              animate={{ scale: [1, 1.05, 1] }}
              transition={{ duration: 1.5, delay: 0.6, repeat: Infinity }}
              className="px-3.5 py-2 rounded-xl bg-[#0F2942] text-white text-xs font-bold inline-flex items-center gap-1.5"
            >
              <Download className="w-3.5 h-3.5 text-amber-300" />
              {isKn ? 'A4 Landscape PDF' : 'Download A4 Landscape PDF'}
            </motion.div>
          </div>
          <div className="mx-auto w-56 h-24 rounded-lg border-2 border-slate-800 bg-slate-50 p-2 flex flex-col justify-between">
            <div className="h-2.5 bg-[#0F2942] rounded-xs w-full" />
            <div className="space-y-1">
              <div className="h-1.5 bg-slate-300 rounded-xs w-full" />
              <div className="h-1.5 bg-slate-300 rounded-xs w-full" />
              <div className="h-2 bg-amber-200 rounded-xs w-full" />
            </div>
            <div className="flex justify-between text-[8px] font-bold text-slate-700">
              <span>Place / Date (2 Rows)</span>
              <span>Employee Sign (1 Line)</span>
            </div>
          </div>
        </div>
      );

    case 'form16_autolink':
      return (
        <div className="w-full max-w-md mx-auto bg-white rounded-xl border border-slate-200 p-4 shadow-md text-slate-900 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex-1 rounded-xl border border-slate-200 bg-slate-50 p-2.5 text-center">
              <FileSpreadsheet className="w-5 h-5 text-[#0F2942] mx-auto" />
              <p className="text-[10px] font-bold mt-1">Annual Salary Sheet</p>
              <p className="text-[9px] text-slate-500">Gross · NPS · LIC · TDS</p>
            </div>
            <motion.div
              animate={{ x: [0, 6, 0] }}
              transition={{ duration: 1.1, repeat: Infinity }}
              className="text-emerald-600"
            >
              <ArrowRight className="w-6 h-6" />
            </motion.div>
            <div className="flex-1 rounded-xl border-2 border-[#0F2942] bg-amber-50 p-2.5 text-center">
              <FileText className="w-5 h-5 text-[#0F2942] mx-auto" />
              <p className="text-[10px] font-bold mt-1">Form No. 16</p>
              <p className="text-[9px] text-emerald-700 font-semibold">Auto-Filled!</p>
            </div>
          </div>
        </div>
      );

    case 'form16_taluk_ddo':
      return (
        <div className="w-full max-w-md mx-auto bg-white rounded-xl border border-slate-200 p-3.5 shadow-md text-slate-900 space-y-2.5">
          <motion.div
            initial={{ scale: 0.97 }}
            animate={{ scale: 1 }}
            className="rounded-lg border-2 border-[#0F2942] bg-blue-50/70 px-3 py-2 flex items-center justify-between"
          >
            <span className="text-[10px] font-semibold text-slate-600">Select Taluk</span>
            <span className="text-xs font-bold text-[#0F2942]">Belagavi / Gokak / Athani ▾</span>
          </motion.div>
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.55 }}
            className="grid grid-cols-2 gap-2 text-[10px]"
          >
            <div className="rounded-lg bg-emerald-50 border border-emerald-200 p-2">
              <p className="text-[9px] text-emerald-800 font-semibold">DDO / BEO Office</p>
              <p className="font-bold text-slate-900">B.E.O Office (Auto)</p>
            </div>
            <div className="rounded-lg bg-emerald-50 border border-emerald-200 p-2">
              <p className="text-[9px] text-emerald-800 font-semibold">PIN Code & Place</p>
              <p className="font-mono-tabular font-bold text-slate-900">590001 (Auto)</p>
            </div>
            <div className="rounded-lg bg-amber-50 border border-amber-200 p-2 col-span-2 flex justify-between">
              <span className="font-semibold text-slate-700">Enter Deductor TAN & Officer Name</span>
              <span className="font-mono-tabular font-bold text-[#0F2942]">BLRB01234A</span>
            </div>
          </motion.div>
        </div>
      );

    case 'form16_regime_deductions':
      return (
        <div className="w-full max-w-md mx-auto bg-white rounded-xl border border-slate-200 p-3.5 shadow-md text-slate-900 space-y-2.5">
          <div className="grid grid-cols-2 gap-2">
            <motion.div
              animate={{ scale: [1, 1.03, 1] }}
              transition={{ duration: 1.6, repeat: Infinity }}
              className="rounded-xl border-2 border-emerald-600 bg-emerald-50 p-2.5 text-center"
            >
              <p className="text-[10px] font-bold text-emerald-900">New Regime u/s 115BAC</p>
              <p className="font-mono-tabular font-bold text-sm text-emerald-800 mt-0.5">₹0 Tax*</p>
              <p className="text-[9px] text-slate-600">Up to ₹12.75L Gross</p>
            </motion.div>
            <div className="rounded-xl border border-slate-300 bg-slate-50 p-2.5 text-center">
              <p className="text-[10px] font-bold text-slate-800">Old Tax Regime</p>
              <p className="font-mono-tabular font-bold text-sm text-slate-900 mt-0.5">80C / 80D / 24</p>
              <p className="text-[9px] text-slate-600">Auto-shows Tax in Words</p>
            </div>
          </div>
          <p className="text-[10px] text-center bg-amber-50 border border-amber-200 rounded-lg py-1 font-semibold text-amber-950">
            Verification Tax Payable: Figures + Words (e.g., Rupees Zero Only)
          </p>
        </div>
      );

    case 'form16_verify_download':
      return (
        <div className="w-full max-w-md mx-auto bg-white rounded-xl border border-slate-200 p-3.5 shadow-md text-slate-900 space-y-2.5">
          <div className="flex justify-center gap-3">
            {['Page 1: Part A & 1–9(A)', 'Page 2: 9(B)–20 & Verification'].map((pg, i) => (
              <motion.div
                key={pg}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.3 }}
                className="w-36 rounded-lg border-2 border-slate-800 bg-slate-50 p-2 space-y-1"
              >
                <div className="h-2.5 bg-[#2B6CB0] rounded-xs w-full" />
                <p className="text-[9px] font-bold text-slate-900">{pg}</p>
                <p className="text-[8px] font-bold text-black">KGID & Details: BOLD</p>
                <p className="text-[8px] text-slate-600">1cm Margin · A4 Portrait</p>
              </motion.div>
            ))}
          </div>
          <div className="text-center">
            <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#0F2942] text-white text-[11px] font-bold">
              <Download className="w-3.5 h-3.5 text-amber-300" />
              Download Form No. 16 PDF
            </span>
          </div>
        </div>
      );

    case 'combined_single_pdf':
      return (
        <div className="w-full max-w-md mx-auto bg-white rounded-xl border border-slate-200 p-3.5 shadow-md text-slate-900 space-y-3">
          <div className="flex justify-center">
            <motion.div
              animate={{ scale: [1, 1.05, 1] }}
              transition={{ duration: 1.4, repeat: Infinity }}
              className="px-4 py-2 rounded-xl bg-[#C2410C] text-white text-xs font-bold shadow-sm inline-flex items-center gap-2"
            >
              <Layers className="w-4 h-4 text-amber-200" />
              {isKn
                ? 'ವೇತನ ಪಟ್ಟಿ + ಫಾರಂ 16 — ಒಂದೇ PDF ಡೌನ್‌ಲೋಡ್'
                : 'Download Salary Sheet + Form 16 (1 PDF)'}
            </motion.div>
          </div>
          <div className="grid grid-cols-3 gap-2 text-center text-[9px]">
            <motion.div
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.25 }}
              className="rounded-lg border-2 border-amber-500 bg-amber-50 p-2"
            >
              <p className="font-bold text-amber-950">Page 1</p>
              <p className="text-slate-700 mt-0.5">Salary Sheet</p>
              <p className="text-[8px] text-slate-500">A4 Landscape</p>
            </motion.div>
            <motion.div
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.55 }}
              className="rounded-lg border-2 border-[#0F2942] bg-blue-50 p-2"
            >
              <p className="font-bold text-[#0F2942]">Page 2</p>
              <p className="text-slate-700 mt-0.5">Form 16 Part A</p>
              <p className="text-[8px] text-slate-500">A4 Portrait</p>
            </motion.div>
            <motion.div
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.85 }}
              className="rounded-lg border-2 border-[#0F2942] bg-blue-50 p-2"
            >
              <p className="font-bold text-[#0F2942]">Page 3</p>
              <p className="text-slate-700 mt-0.5">Form 16 Verify</p>
              <p className="text-[8px] text-slate-500">A4 Portrait</p>
            </motion.div>
          </div>
        </div>
      );

    case 'save_share_finish':
      return (
        <div className="w-full max-w-md mx-auto bg-white rounded-xl border border-slate-200 p-4 shadow-md text-slate-900 text-center space-y-2.5">
          <motion.div
            initial={{ scale: 0.7, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: 'spring', stiffness: 220, damping: 16 }}
            className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto"
          >
            <CheckCircle2 className="w-7 h-7" />
          </motion.div>
          <p className="text-sm font-bold text-[#0F2942]">
            {isKn ? 'KGID ಸಂಖ್ಯೆಗೆ ಎಲ್ಲಾ ಡೇಟಾ ಸೇವ್ ಆಗಿದೆ!' : 'All Data Saved Safely by KGID No.!'}
          </p>
          <p className="text-[11px] text-slate-600">
            {isKn
              ? 'ಮುಂದಿನ ಬಾರಿ ಲಾಗಿನ್ ಆದ ತಕ್ಷಣ ನಿಮ್ಮ ವೇತನ ಪಟ್ಟಿ ಮತ್ತು ಫಾರಂ 16 ಸಿದ್ಧವಿರುತ್ತದೆ.'
              : 'Next time you log in with your KGID No., your Salary Sheet & Form 16 load immediately.'}
          </p>
        </div>
      );
  }
};

export const AnimatedTutorialPlayer: React.FC<AnimatedTutorialPlayerProps> = ({
  initialVideoId = 'salary_guide',
  initialLanguage,
  onNavigateModule,
}) => {
  const [selectedVideoId, setSelectedVideoId] = useState<TutorialVideoId>(initialVideoId);
  const [voiceLang, setVoiceLang] = useState<'kn' | 'en'>(initialLanguage);
  const [pace, setPace] = useState<PaceOption>('normal');
  const [slideIdx, setSlideIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [loadingAudio, setLoadingAudio] = useState(false);
  const [slideProgress, setSlideProgress] = useState(0);
  const [voiceEngineLabel, setVoiceEngineLabel] = useState<'studio' | 'device' | null>(null);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const advanceTimerRef = useRef<number | null>(null);
  const progressTimerRef = useRef<number | null>(null);
  const playSessionRef = useRef(0);

  const currentVideo =
    TUTORIAL_VIDEOS.find((v) => v.id === selectedVideoId) ?? TUTORIAL_VIDEOS[0];
  const currentSlide: TutorialSlide = currentVideo.slides[slideIdx] ?? currentVideo.slides[0];
  const isKn = voiceLang === 'kn';

  useEffect(() => {
    setSelectedVideoId(initialVideoId);
    setSlideIdx(0);
    setIsPlaying(false);
  }, [initialVideoId]);

  const stopAllPlayback = useCallback(() => {
    playSessionRef.current += 1;
    if (advanceTimerRef.current) {
      window.clearTimeout(advanceTimerRef.current);
      advanceTimerRef.current = null;
    }
    if (progressTimerRef.current) {
      window.clearInterval(progressTimerRef.current);
      progressTimerRef.current = null;
    }
    if (audioRef.current) {
      audioRef.current.onended = null;
      audioRef.current.ontimeupdate = null;
      audioRef.current.onerror = null;
      audioRef.current.pause();
      audioRef.current = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setLoadingAudio(false);
  }, []);

  useEffect(() => {
    return () => {
      stopAllPlayback();
    };
  }, [stopAllPlayback]);

  const advanceToNextOrStop = useCallback(
    (sessionId: number, currentIndex: number, totalSlides: number) => {
      if (playSessionRef.current !== sessionId) return;
      setSlideProgress(100);
      advanceTimerRef.current = window.setTimeout(() => {
        if (playSessionRef.current !== sessionId) return;
        if (currentIndex + 1 < totalSlides) {
          setSlideIdx(currentIndex + 1);
        } else {
          setIsPlaying(false);
        }
      }, 750);
    },
    [],
  );

  // Synchronized slide playback effect: strictly advances ONLY after current slide's narration finishes
  useEffect(() => {
    if (!isPlaying) {
      stopAllPlayback();
      return;
    }

    stopAllPlayback();
    const sessionId = playSessionRef.current;
    const slides = currentVideo.slides;
    const slide = slides[slideIdx];
    if (!slide) return;

    const scriptText = voiceLang === 'kn' ? slide.narrationKn : slide.narrationEn;
    const paceCfg = PACE_CONFIG[pace];
    setSlideProgress(0);

    // Pre-fetch next slide's Gemini TTS audio silently in background for seamless transitions
    const nextSlide = slides[slideIdx + 1];
    if (nextSlide && !isMuted) {
      const nextText = voiceLang === 'kn' ? nextSlide.narrationKn : nextSlide.narrationEn;
      void fetchSlideTtsAudioUrl(nextText, voiceLang, `${currentVideo.id}:${nextSlide.id}`);
    }

    // Muted visual-only slideshow mode: timed gently to natural reading pace (~8s)
    if (isMuted) {
      const durationMs = 8000;
      const start = Date.now();
      progressTimerRef.current = window.setInterval(() => {
        if (playSessionRef.current !== sessionId) return;
        const pct = Math.min(100, ((Date.now() - start) / durationMs) * 100);
        setSlideProgress(pct);
        if (pct >= 100) {
          if (progressTimerRef.current) window.clearInterval(progressTimerRef.current);
          advanceToNextOrStop(sessionId, slideIdx, slides.length);
        }
      }, 120);
      return;
    }

    const startSpeechFallback = () => {
      if (playSessionRef.current !== sessionId) return;
      setLoadingAudio(false);

      if (typeof window !== 'undefined' && typeof window.speechSynthesis !== 'undefined') {
        setVoiceEngineLabel('device');
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(scriptText);
        utterance.lang = voiceLang === 'kn' ? 'kn-IN' : 'en-IN';
        utterance.rate = paceCfg.speechRate;
        utterance.pitch = 1.0;

        const chosenVoice = pickIndianBrowserVoice(voiceLang);
        if (chosenVoice) {
          utterance.voice = chosenVoice;
        }

        // Smooth visual progress bar synced to estimated duration; actual advance is strictly locked to utterance.onend!
        const estimatedMs = Math.max(4500, (scriptText.length / 13) * 1000 / paceCfg.speechRate);
        const startedAt = Date.now();
        progressTimerRef.current = globalThis.setInterval(() => {
          if (playSessionRef.current !== sessionId) return;
          const pct = Math.min(95, ((Date.now() - startedAt) / estimatedMs) * 100);
          setSlideProgress(pct);
        }, 150) as unknown as number;

        utterance.onend = () => {
          if (progressTimerRef.current) globalThis.clearInterval(progressTimerRef.current);
          advanceToNextOrStop(sessionId, slideIdx, slides.length);
        };
        utterance.onerror = () => {
          if (progressTimerRef.current) globalThis.clearInterval(progressTimerRef.current);
          advanceToNextOrStop(sessionId, slideIdx, slides.length);
        };

        window.speechSynthesis.speak(utterance);
      } else {
        // Fallback if browser lacks speechSynthesis entirely
        const durationMs = 8500;
        const start = Date.now();
        progressTimerRef.current = globalThis.setInterval(() => {
          if (playSessionRef.current !== sessionId) return;
          const pct = Math.min(100, ((Date.now() - start) / durationMs) * 100);
          setSlideProgress(pct);
          if (pct >= 100) {
            if (progressTimerRef.current) globalThis.clearInterval(progressTimerRef.current);
            advanceToNextOrStop(sessionId, slideIdx, slides.length);
          }
        }, 120) as unknown as number;
      }
    };

    const runAudioNarration = async () => {
      setLoadingAudio(true);
      const audioUrl = await fetchSlideTtsAudioUrl(
        scriptText,
        voiceLang,
        `${currentVideo.id}:${slide.id}`,
      );
      if (playSessionRef.current !== sessionId) return;

      if (!audioUrl) {
        startSpeechFallback();
        return;
      }

      setLoadingAudio(false);
      setVoiceEngineLabel('studio');

      const audio = new Audio(audioUrl);
      audio.playbackRate = paceCfg.audioRate;
      audioRef.current = audio;

      audio.ontimeupdate = () => {
        if (playSessionRef.current !== sessionId) return;
        if (audio.duration && Number.isFinite(audio.duration) && audio.duration > 0) {
          setSlideProgress(Math.min(100, (audio.currentTime / audio.duration) * 100));
        }
      };

      audio.onended = () => {
        advanceToNextOrStop(sessionId, slideIdx, slides.length);
      };

      audio.onerror = () => {
        startSpeechFallback();
      };

      try {
        await audio.play();
      } catch {
        startSpeechFallback();
      }
    };

    void runAudioNarration();

    return () => {
      stopAllPlayback();
    };
  }, [isPlaying, slideIdx, selectedVideoId, voiceLang, pace, isMuted, currentVideo, stopAllPlayback, advanceToNextOrStop]);

  const handleSelectVideo = (id: TutorialVideoId) => {
    stopAllPlayback();
    setSelectedVideoId(id);
    setSlideIdx(0);
    setSlideProgress(0);
    setIsPlaying(true);
  };

  const handleTogglePlay = () => {
    if (!isPlaying && slideIdx === currentVideo.slides.length - 1 && slideProgress >= 99) {
      setSlideIdx(0);
      setSlideProgress(0);
    }
    setIsPlaying((prev) => !prev);
  };

  return (
    <div className="space-y-4">
      {/* Video Selector Cards (2 Requested Videos) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {TUTORIAL_VIDEOS.map((vid) => {
          const active = vid.id === selectedVideoId;
          return (
            <button
              key={vid.id}
              type="button"
              onClick={() => handleSelectVideo(vid.id)}
              className={`text-left rounded-xl p-3.5 border transition-all ${
                active
                  ? 'bg-[#0F2942] text-white border-[#0F2942] shadow-sm'
                  : 'bg-white text-slate-900 border-slate-200 hover:border-[#0F2942]/40 hover:bg-slate-50'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span
                  className={`text-[10px] font-bold uppercase tracking-wide ${
                    active ? 'text-amber-300' : 'text-[#C2410C]'
                  }`}
                >
                  {isKn ? vid.badgeKn : vid.badgeEn}
                </span>
                <span
                  className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 ${
                    active ? 'bg-amber-400 text-[#0F2942]' : 'bg-slate-100 text-[#0F2942]'
                  }`}
                >
                  <Play className="w-3.5 h-3.5 ml-0.5" />
                </span>
              </div>
              <p className="text-xs sm:text-sm font-bold mt-1.5 leading-snug">
                {isKn ? vid.titleKn : vid.titleEn}
              </p>
              <p className={`text-[11px] mt-1 ${active ? 'text-slate-300' : 'text-slate-500'}`}>
                {isKn ? vid.durationLabelKn : vid.durationLabelEn}
              </p>
            </button>
          );
        })}
      </div>

      {/* Controls Strip: Voice Language + Indian Speaking Speed */}
      <div className="flex flex-wrap items-center justify-between gap-2 bg-slate-100 border border-slate-200 rounded-xl px-3 py-2">
        <div className="flex items-center gap-1.5">
          <span className="text-[11px] font-semibold text-slate-700 mr-1">
            {isKn ? 'ಧ್ವನಿ ಭಾಷೆ:' : 'Voice:'}
          </span>
          <button
            type="button"
            onClick={() => setVoiceLang('kn')}
            className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors ${
              voiceLang === 'kn'
                ? 'bg-[#0F2942] text-white'
                : 'bg-white text-slate-700 border border-slate-300 hover:bg-slate-50'
            }`}
          >
            ಕನ್ನಡ ಧ್ವನಿ
          </button>
          <button
            type="button"
            onClick={() => setVoiceLang('en')}
            className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors ${
              voiceLang === 'en'
                ? 'bg-[#0F2942] text-white'
                : 'bg-white text-slate-700 border border-slate-300 hover:bg-slate-50'
            }`}
          >
            English (Indian)
          </button>
        </div>

        <div className="flex items-center gap-1">
          <span className="text-[11px] font-semibold text-slate-600 mr-1">
            {isKn ? 'ವೇಗ:' : 'Speed:'}
          </span>
          {(['slow', 'normal', 'fast'] as PaceOption[]).map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => setPace(p)}
              className={`px-2 py-1 rounded-lg text-[11px] font-semibold transition-colors ${
                pace === p
                  ? 'bg-amber-500 text-[#0F2942]'
                  : 'bg-white text-slate-700 border border-slate-300 hover:bg-slate-50'
              }`}
            >
              {isKn ? PACE_CONFIG[p].labelKn : PACE_CONFIG[p].labelEn}
            </button>
          ))}
        </div>
      </div>

      {/* Main Animated Video Screen */}
      <div className="rounded-2xl overflow-hidden border border-slate-800 bg-gradient-to-b from-[#0B1E33] via-[#0F2942] to-[#091829] text-white shadow-md">
        {/* Top Slide Bar */}
        <div className="px-4 py-2.5 border-b border-white/10 flex items-center justify-between gap-2 text-xs">
          <span className="font-bold text-amber-300 truncate">
            {isKn ? currentSlide.titleKn : currentSlide.titleEn}
          </span>
          <span className="font-mono-tabular text-[11px] text-slate-300 shrink-0">
            {slideIdx + 1} / {currentVideo.slides.length}
          </span>
        </div>

        {/* Animated Stage */}
        <div className="p-4 sm:p-5 min-h-[250px] flex flex-col justify-center items-center relative">
          <AnimatePresence mode="wait">
            <motion.div
              key={`${currentVideo.id}-${currentSlide.id}`}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.35 }}
              className="w-full space-y-3"
            >
              <AnimatedSlideCanvas scene={currentSlide.scene} isKn={isKn} />

              <div className="text-center">
                <span className="inline-block px-3 py-1 rounded-lg bg-white/10 border border-white/15 text-[11px] font-semibold text-amber-200">
                  {isKn ? currentSlide.highlightKn : currentSlide.highlightEn}
                </span>
              </div>
            </motion.div>
          </AnimatePresence>

          {/* Big Play Overlay when paused at start */}
          {!isPlaying && slideIdx === 0 && slideProgress === 0 && (
            <button
              type="button"
              onClick={() => setIsPlaying(true)}
              className="mt-3 px-5 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-[#0F2942] text-xs sm:text-sm font-bold inline-flex items-center gap-2 shadow-lg transition-transform hover:scale-105"
            >
              <Play className="w-4 h-4 fill-current" />
              <span>
                {isKn
                  ? 'ಕನ್ನಡ ಧ್ವನಿಯೊಂದಿಗೆ ವಿಡಿಯೋ ಪ್ರಾರಂಭಿಸಿ'
                  : 'Play Animated Guide with Voice'}
              </span>
            </button>
          )}
        </div>

        {/* Synchronized Subtitle Bar */}
        <div className="bg-black/45 px-4 py-2.5 border-t border-white/10 min-h-[58px] flex items-center justify-between gap-3">
          <p className="text-xs sm:text-[13px] text-slate-100 leading-relaxed">
            {isKn ? currentSlide.captionKn : currentSlide.captionEn}
          </p>
          {loadingAudio && (
            <span className="inline-flex items-center gap-1.5 text-[11px] text-amber-300 shrink-0">
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
              {isKn ? 'ಧ್ವನಿ...' : 'Voice...'}
            </span>
          )}
        </div>

        {/* Slide Progress Timeline */}
        <div className="px-4 pt-2.5 pb-1 flex items-center gap-1.5 bg-[#081524]">
          {currentVideo.slides.map((s, idx) => {
            const fillPct = idx < slideIdx ? 100 : idx === slideIdx ? slideProgress : 0;
            return (
              <button
                key={s.id}
                type="button"
                aria-label={`Slide ${idx + 1}`}
                onClick={() => {
                  setSlideIdx(idx);
                  setSlideProgress(0);
                  setIsPlaying(true);
                }}
                className="flex-1 h-2 rounded-full bg-white/15 overflow-hidden cursor-pointer"
              >
                <div
                  className="h-full bg-amber-400 transition-[width] duration-150"
                  style={{ width: `${fillPct}%` }}
                />
              </button>
            );
          })}
        </div>

        {/* Video Transport Controls */}
        <div className="px-4 py-2.5 bg-[#081524] flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={handleTogglePlay}
              className="min-h-[38px] px-3.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-[#0F2942] text-xs font-bold inline-flex items-center gap-1.5"
            >
              {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              <span>{isPlaying ? (isKn ? 'ವಿರಾಮ' : 'Pause') : isKn ? 'ಪ್ಲೇ ಮಾಡಿ' : 'Play'}</span>
            </button>

            <button
              type="button"
              disabled={slideIdx === 0}
              onClick={() => {
                setSlideIdx((i) => Math.max(0, i - 1));
                setSlideProgress(0);
              }}
              aria-label="Previous slide"
              className="min-w-[36px] min-h-[38px] rounded-lg bg-white/10 hover:bg-white/20 disabled:opacity-35 flex items-center justify-center"
            >
              <SkipBack className="w-3.5 h-3.5" />
            </button>

            <button
              type="button"
              disabled={slideIdx >= currentVideo.slides.length - 1}
              onClick={() => {
                setSlideIdx((i) => Math.min(currentVideo.slides.length - 1, i + 1));
                setSlideProgress(0);
              }}
              aria-label="Next slide"
              className="min-w-[36px] min-h-[38px] rounded-lg bg-white/10 hover:bg-white/20 disabled:opacity-35 flex items-center justify-center"
            >
              <SkipForward className="w-3.5 h-3.5" />
            </button>

            <button
              type="button"
              onClick={() => {
                setSlideIdx(0);
                setSlideProgress(0);
                setIsPlaying(true);
              }}
              aria-label="Replay"
              className="min-w-[36px] min-h-[38px] rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>

            <button
              type="button"
              onClick={() => setIsMuted((m) => !m)}
              aria-label={isMuted ? 'Unmute' : 'Mute'}
              className="min-w-[36px] min-h-[38px] rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center"
            >
              {isMuted ? (
                <VolumeX className="w-3.5 h-3.5 text-red-300" />
              ) : (
                <Volume2 className="w-3.5 h-3.5 text-emerald-300" />
              )}
            </button>
          </div>

          <div className="flex items-center gap-2">
            {voiceEngineLabel && !isMuted && (
              <span className="text-[10px] text-slate-400">
                {voiceEngineLabel === 'studio'
                  ? isKn
                    ? 'HD AI ಧ್ವನಿ'
                    : 'HD AI Voice'
                  : isKn
                    ? 'ಸಾಧನದ ಧ್ವನಿ'
                    : 'Device Voice'}
              </span>
            )}
            {currentSlide.targetModule && onNavigateModule && (
              <button
                type="button"
                onClick={() => onNavigateModule(currentSlide.targetModule!)}
                className="min-h-[36px] px-3 rounded-lg bg-white/12 hover:bg-white/20 border border-white/20 text-xs font-semibold text-white inline-flex items-center gap-1"
              >
                <span>{isKn ? 'ಈ ಪುಟ ತೆರೆಯಿರಿ' : 'Open Screen'}</span>
                <ArrowRight className="w-3 h-3 text-amber-300" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
