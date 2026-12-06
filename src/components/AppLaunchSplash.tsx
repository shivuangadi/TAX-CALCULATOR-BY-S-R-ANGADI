import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, Volume2 } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

interface AppLaunchSplashProps {
  onDone?: () => void;
}

function pickIndianVoice(lang: 'kn' | 'en'): SpeechSynthesisVoice | null {
  if (typeof window === 'undefined' || typeof window.speechSynthesis === 'undefined') {
    return null;
  }
  const voices = window.speechSynthesis.getVoices();
  if (!voices.length) return null;

  if (lang === 'kn') {
    return (
      voices.find((v) => v.lang.toLowerCase() === 'kn-in') ||
      voices.find((v) => v.lang.toLowerCase().startsWith('kn')) ||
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
 * Plays a warm, crisp 3-note welcome chime via Web Audio API.
 * Returns true if AudioContext successfully started (not blocked by browser autoplay policy).
 */
function playWelcomeChime(): boolean {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return false;

    const ctx = new AudioCtx();
    if (ctx.state === 'suspended') {
      void ctx.resume();
    }

    const now = ctx.currentTime;
    const notes = [523.25, 659.25, 783.99, 1046.5]; // C5 - E5 - G5 - C6 warm triad chime

    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now + idx * 0.11);

      gain.gain.setValueAtTime(0.001, now + idx * 0.11);
      gain.gain.exponentialRampToValueAtTime(0.11, now + idx * 0.11 + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.11 + 0.55);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now + idx * 0.11);
      osc.stop(now + idx * 0.11 + 0.58);
    });

    globalThis.setTimeout(() => {
      void ctx.close().catch(() => {});
    }, 1500);

    return ctx.state === 'running';
  } catch {
    return false;
  }
}

export const AppLaunchSplash: React.FC<AppLaunchSplashProps> = ({ onDone }) => {
  const { language } = useLanguage();
  const isKn = language === 'kn';

  const [visible, setVisible] = useState(true);
  const [imgFailed, setImgFailed] = useState(false);
  const [audioPlayed, setAudioPlayed] = useState(false);

  const dismissedRef = useRef(false);
  const soundTriggeredRef = useRef(false);
  const autoTimerRef = useRef<number | null>(null);

  const welcomeKnText = 'ಎಸ್. ಆರ್. ಅಂಗಡಿ ಅವರ ಟ್ಯಾಕ್ಸ್ ಕ್ಯಾಲ್ಕುಲೇಟರ್ ಆ್ಯಪ್‌ಗೆ ಸುಸ್ವಾಗತ.';
  const welcomeEnText = 'Welcome to Tax Calculator by S R Angadi.';

  const dismissSplash = useCallback(() => {
    if (dismissedRef.current) return;
    dismissedRef.current = true;
    if (autoTimerRef.current) {
      globalThis.clearTimeout(autoTimerRef.current);
      autoTimerRef.current = null;
    }
    setVisible(false);
    globalThis.setTimeout(() => {
      onDone?.();
    }, 420);
  }, [onDone]);

  const triggerWelcomeNote = useCallback(
    (fromUserGesture: boolean) => {
      if (soundTriggeredRef.current && !fromUserGesture) return;
      if (soundTriggeredRef.current && audioPlayed) return;
      soundTriggeredRef.current = true;

      const chimeStarted = playWelcomeChime();
      if (chimeStarted) {
        setAudioPlayed(true);
      }

      if (typeof window !== 'undefined' && typeof window.speechSynthesis !== 'undefined') {
        try {
          window.speechSynthesis.cancel();

          const knUtterance = new SpeechSynthesisUtterance(welcomeKnText);
          knUtterance.lang = 'kn-IN';
          knUtterance.rate = 0.94;
          knUtterance.pitch = 1.0;
          const knVoice = pickIndianVoice('kn');
          if (knVoice) knUtterance.voice = knVoice;

          const enUtterance = new SpeechSynthesisUtterance(welcomeEnText);
          enUtterance.lang = 'en-IN';
          enUtterance.rate = 0.94;
          enUtterance.pitch = 1.0;
          const enVoice = pickIndianVoice('en');
          if (enVoice) enUtterance.voice = enVoice;

          const extendSafetyTimer = () => {
            if (autoTimerRef.current) {
              globalThis.clearTimeout(autoTimerRef.current);
            }
            autoTimerRef.current = globalThis.setTimeout(() => {
              dismissSplash();
            }, 9500) as unknown as number;
          };

          const speakEnglishNext = () => {
            if (dismissedRef.current) return;
            globalThis.setTimeout(() => {
              if (dismissedRef.current) return;
              try {
                window.speechSynthesis.speak(enUtterance);
              } catch {
                dismissSplash();
              }
            }, 220);
          };

          knUtterance.onstart = () => {
            setAudioPlayed(true);
            extendSafetyTimer();
          };
          knUtterance.onend = () => {
            speakEnglishNext();
          };
          knUtterance.onerror = () => {
            speakEnglishNext();
          };

          enUtterance.onstart = () => {
            setAudioPlayed(true);
            extendSafetyTimer();
          };
          enUtterance.onend = () => {
            if (!dismissedRef.current) {
              if (autoTimerRef.current) {
                globalThis.clearTimeout(autoTimerRef.current);
              }
              autoTimerRef.current = globalThis.setTimeout(() => {
                dismissSplash();
              }, 480) as unknown as number;
            }
          };
          enUtterance.onerror = () => {
            if (!dismissedRef.current) {
              dismissSplash();
            }
          };

          // Slight 280ms delay so the warm welcome chime opens gracefully before Kannada + English welcome plays
          globalThis.setTimeout(() => {
            if (dismissedRef.current) return;
            try {
              window.speechSynthesis.speak(knUtterance);
            } catch {
              // Ignore browser autoplay block
            }
          }, 280);
        } catch {
          // Ignore speech synthesis errors
        }
      }
    },
    [audioPlayed, dismissSplash],
  );

  useEffect(() => {
    // Attempt immediate welcome chime + Kannada & English welcome note as app opens
    triggerWelcomeNote(false);

    // Ensure splash gracefully auto-dismisses even if browser blocks autoplay
    autoTimerRef.current = globalThis.setTimeout(() => {
      dismissSplash();
    }, 6500) as unknown as number;

    return () => {
      if (autoTimerRef.current) {
        globalThis.clearTimeout(autoTimerRef.current);
      }
    };
  }, [dismissSplash, triggerWelcomeNote]);

  const handleEnterClick = () => {
    if (!audioPlayed) {
      triggerWelcomeNote(true);
      // Let Kannada + English welcome notes play while staying smoothly on screen, or allow a second click to enter immediately
    } else {
      dismissSplash();
    }
  };

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="app-launch-splash"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.4, ease: 'easeOut' } }}
          onClick={() => {
            if (!audioPlayed) {
              triggerWelcomeNote(true);
            }
          }}
          className="fixed inset-0 z-[100] no-print bg-gradient-to-br from-[#081726] via-[#0F2942] to-[#163656] flex flex-col items-center justify-center p-6 text-center select-none"
        >
          {/* Zooming App Icon Emblem */}
          <div className="relative flex items-center justify-center">
            <motion.div
              aria-hidden="true"
              initial={{ scale: 0.5, opacity: 0 }}
              animate={{ scale: [0.5, 1.25, 1.38], opacity: [0, 0.45, 0] }}
              transition={{ duration: 1.8, ease: 'easeOut' }}
              className="absolute w-44 h-44 sm:w-52 sm:h-52 rounded-full border-2 border-amber-300/60"
            />

            <motion.div
              initial={{ scale: 0.28, opacity: 0 }}
              animate={{ scale: [0.28, 1.12, 1], opacity: 1 }}
              transition={{ duration: 1.05, ease: [0.16, 1, 0.3, 1] }}
              className="relative z-10 w-36 h-36 sm:w-44 sm:h-44 rounded-full bg-white p-1.5 shadow-2xl ring-4 ring-amber-400/75 flex items-center justify-center overflow-hidden"
            >
              {imgFailed ? (
                <div className="w-full h-full rounded-full bg-[#0F2942] text-amber-300 flex items-center justify-center font-bold text-3xl">
                  TAX
                </div>
              ) : (
                <img
                  src={`${import.meta.env.BASE_URL}app-logo.png`}
                  alt="Tax Calculator by S R Angadi"
                  referrerPolicy="no-referrer"
                  onError={() => setImgFailed(true)}
                  className="w-full h-full rounded-full object-cover"
                />
              )}
            </motion.div>
          </div>

          {/* App Title & Bilingual Welcome Note (Both Kannada & English) */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.45, duration: 0.65, ease: 'easeOut' }}
            className="mt-7 max-w-md space-y-2"
          >
            <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
              Tax Calculator by S R Angadi
            </h1>
            <p className="text-sm sm:text-base font-semibold text-amber-300 leading-relaxed">
              ಎಸ್. ಆರ್. ಅಂಗಡಿ ಅವರ ಟ್ಯಾಕ್ಸ್ ಕ್ಯಾಲ್ಕುಲೇಟರ್ ಆ್ಯಪ್‌ಗೆ ಸುಸ್ವಾಗತ!
            </p>
            <p className="text-xs sm:text-sm font-medium text-amber-100/95 leading-relaxed">
              Welcome to Tax Calculator by S R Angadi!
            </p>
            <p className="text-xs text-slate-300 pt-1 leading-relaxed">
              {isKn
                ? 'ಕರ್ನಾಟಕ ಸರ್ಕಾರಿ ಶಿಕ್ಷಕರು ಮತ್ತು ನೌಕರರ ವಾರ್ಷಿಕ ವೇತನ ಪಟ್ಟಿ, ಆದಾಯ ತೆರಿಗೆ ಹಾಗೂ ಫಾರಂ ನಂ. 16'
                : 'Karnataka Government Teachers & Employees Annual Salary Sheet, Income Tax & Form No. 16'}
            </p>
          </motion.div>

          {/* Action / Audio Trigger Control */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.75, duration: 0.45 }}
            className="mt-7 flex items-center justify-center gap-3"
          >
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                handleEnterClick();
              }}
              className="min-h-[44px] inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-[#0F2942] text-xs sm:text-sm font-bold shadow-lg transition-colors"
            >
              {!audioPlayed && <Volume2 className="w-4 h-4 shrink-0" />}
              <span>
                {audioPlayed
                  ? isKn
                    ? 'ಆ್ಯಪ್ ಪ್ರವೇಶಿಸಿ'
                    : 'Enter App'
                  : isKn
                    ? 'ಸ್ವಾಗತ ಧ್ವನಿ ಕೇಳಿ & ಪ್ರವೇಶಿಸಿ'
                    : 'Play Welcome & Enter'}
              </span>
              <ArrowRight className="w-4 h-4 shrink-0" />
            </button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
