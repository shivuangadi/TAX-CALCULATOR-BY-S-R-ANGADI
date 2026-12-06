import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  Bot,
  HelpCircle,
  Loader2,
  MessageSquare,
  PlayCircle,
  Send,
  Sparkles,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { QUICK_HELP_PROMPTS, type TutorialVideoId } from '../data/tutorialVideos';
import { useLanguage } from '../context/LanguageContext';
import { useTaxWorkspace } from '../context/TaxWorkspaceContext';
import {
  askAppAssistant,
  fetchSlideTtsAudioUrl,
  type AssistantChatMessage,
} from '../services/assistantService';
import type { ModuleId } from '../types';
import { AnimatedTutorialPlayer } from './AnimatedTutorialPlayer';

interface AiAssistantHelpProps {
  open: boolean;
  initialTab?: 'chat' | 'videos';
  initialVideoId?: TutorialVideoId;
  activeModule: ModuleId;
  financialYear: string;
  onOpen: (tab?: 'chat' | 'videos', videoId?: TutorialVideoId) => void;
  onClose: () => void;
  onNavigateModule: (id: ModuleId) => void;
}

export const AiAssistantHelp: React.FC<AiAssistantHelpProps> = ({
  open,
  initialTab = 'chat',
  initialVideoId = 'salary_guide',
  activeModule,
  financialYear,
  onOpen,
  onClose,
  onNavigateModule,
}) => {
  const { language } = useLanguage();
  const isKn = language === 'kn';
  const {
    generatorConfig,
    salaryTotals,
    taxComparison,
    selectedRegime,
  } = useTaxWorkspace();

  const [activeTab, setActiveTab] = useState<'chat' | 'videos'>(initialTab);
  const [selectedVideoId, setSelectedVideoId] = useState<TutorialVideoId>(initialVideoId);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [speakingMsgId, setSpeakingMsgId] = useState<string | null>(null);
  const speakAudioRef = useRef<HTMLAudioElement | null>(null);
  const chatEndRef = useRef<HTMLDivElement | null>(null);

  const [messages, setMessages] = useState<AssistantChatMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      text: isKn
        ? 'ನಮಸ್ಕಾರ! ನಾನು "Tax Calculator by S R Angadi" ಆ್ಯಪ್‌ನ AI ಸಹಾಯಕ. ವಾರ್ಷಿಕ ವೇತನ ಪಟ್ಟಿ ತುಂಬುವುದು, 7ನೇ ವೇತನ ಇಂಕ್ರಿಮೆಂಟ್, DA ಬಾಕಿ, ಫಾರಂ ನಂ. 16 ಅಥವಾ ಒಂದೇ PDF ಡೌನ್‌ಲೋಡ್ ಕುರಿತು ಯಾವುದೇ ಪ್ರಶ್ನೆ ಕೇಳಿ — ಅಥವಾ ಮೇಲಿನ "ವಿಡಿಯೋ ಮಾರ್ಗದರ್ಶಿ" ಟ್ಯಾಬ್‌ನಲ್ಲಿ ಧ್ವನಿ ಸಹಿತ ವಿಡಿಯೋ ನೋಡಿ!'
        : 'Namaskara! I am the AI Help Assistant for Tax Calculator by S R Angadi. Ask me anything about filling the Annual Salary Sheet, 7th Pay increment, DA arrears, Form No. 16, or downloading both in one single PDF — or open the "Video Guides" tab above for animated Kannada & English voice tutorials!',
      recommendedVideo: 'salary_guide',
    },
  ]);

  useEffect(() => {
    if (open) {
      setActiveTab(initialTab);
      setSelectedVideoId(initialVideoId);
    }
  }, [open, initialTab, initialVideoId]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, busy, open]);

  const stopSpeaking = () => {
    if (speakAudioRef.current) {
      speakAudioRef.current.pause();
      speakAudioRef.current = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setSpeakingMsgId(null);
  };

  useEffect(() => {
    if (!open) {
      stopSpeaking();
    }
  }, [open]);

  const handleReadAloud = async (msg: AssistantChatMessage) => {
    if (speakingMsgId === msg.id) {
      stopSpeaking();
      return;
    }
    stopSpeaking();
    setSpeakingMsgId(msg.id);

    const cleanText = msg.text.replace(/[*#`]/g, '').slice(0, 950);
    const hasKannada = /[\u0C80-\u0CFF]/.test(cleanText);
    const speechLang: 'kn' | 'en' = hasKannada ? 'kn' : 'en';

    const audioUrl = await fetchSlideTtsAudioUrl(cleanText, speechLang);
    if (audioUrl) {
      const audio = new Audio(audioUrl);
      audio.playbackRate = 0.96;
      speakAudioRef.current = audio;
      audio.onended = () => setSpeakingMsgId(null);
      audio.onerror = () => setSpeakingMsgId(null);
      try {
        await audio.play();
        return;
      } catch {
        // Fall through to browser speech
      }
    }

    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      const utt = new SpeechSynthesisUtterance(cleanText);
      utt.lang = speechLang === 'kn' ? 'kn-IN' : 'en-IN';
      utt.rate = 0.9;
      utt.onend = () => setSpeakingMsgId(null);
      utt.onerror = () => setSpeakingMsgId(null);
      window.speechSynthesis.speak(utt);
    } else {
      setSpeakingMsgId(null);
    }
  };

  const sendQuestion = async (questionText: string) => {
    const trimmed = questionText.trim();
    if (!trimmed || busy) return;

    setErrorMsg(null);
    const userMsg: AssistantChatMessage = {
      id: `u_${Date.now()}`,
      role: 'user',
      text: trimmed,
    };

    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setInput('');
    setBusy(true);

    try {
      const result = await askAppAssistant(
        trimmed,
        nextHistory.slice(-8).map((m) => ({ role: m.role, text: m.text })),
        language,
        {
          activeModule,
          financialYear,
          grossSalary: salaryTotals.grossSalary,
          oldTax: taxComparison.oldRegime.taxWithCess,
          newTax: taxComparison.newRegime.taxWithCess,
          selectedRegime,
          hasBasicPay: generatorConfig.startingBasicPay > 0,
        },
      );

      setMessages((prev) => [
        ...prev,
        {
          id: `a_${Date.now()}`,
          role: 'assistant',
          text: result.reply,
          source: result.source,
          recommendedVideo: result.recommendedVideo,
          recommendedModule: result.recommendedModule,
        },
      ]);
    } catch (err: unknown) {
      const msg =
        err instanceof Error
          ? err.message
          : isKn
            ? 'AI ಸಹಾಯಕನಿಂದ ಉತ್ತರ ಪಡೆಯಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ. ದಯವಿಟ್ಟು ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.'
            : 'Could not reach AI Assistant. Please try again.';
      setErrorMsg(msg);
    } finally {
      setBusy(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void sendQuestion(input);
  };

  const handleJumpToModule = (modId: ModuleId) => {
    onNavigateModule(modId);
    onClose();
  };

  return (
    <>
      {/* Always-accessible Floating AI Help Button (hidden in print/PDF) */}
      {!open && (
        <button
          type="button"
          onClick={() => onOpen('chat')}
          aria-label={isKn ? 'AI ಸಹಾಯ ಮತ್ತು ವಿಡಿಯೋ ಮಾರ್ಗದರ್ಶಿ' : 'AI Help Assistant & Video Guides'}
          className="fixed bottom-5 right-5 z-40 no-print min-h-[52px] px-4 py-2.5 rounded-full bg-[#0F2942] hover:bg-[#16385A] text-white shadow-xl border-2 border-amber-400 flex items-center gap-2.5 transition-transform hover:scale-105 active:scale-95"
        >
          <span className="w-8 h-8 rounded-full bg-amber-400 text-[#0F2942] flex items-center justify-center shrink-0">
            <Sparkles className="w-4 h-4" />
          </span>
          <span className="text-left leading-tight pr-1">
            <span className="block text-xs sm:text-sm font-bold">
              {isKn ? 'AI ಸಹಾಯ' : 'AI Help'}
            </span>
            <span className="block text-[10px] text-amber-200 font-medium">
              {isKn ? 'ಪ್ರಶ್ನೆ & ವಿಡಿಯೋ' : 'Q&A & Videos'}
            </span>
          </span>
        </button>
      )}

      {/* Modal / Slide-over Help Center */}
      {open && (
        <div
          className="fixed inset-0 z-50 no-print bg-slate-950/60 backdrop-blur-[2px] flex items-end sm:items-center justify-center p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-label={isKn ? 'AI ಸಹಾಯ ಕೇಂದ್ರ' : 'AI Help Assistant'}
        >
          <div className="bg-white w-full sm:max-w-3xl h-[92vh] sm:h-auto sm:max-h-[90vh] rounded-t-2xl sm:rounded-2xl shadow-2xl border border-slate-200 flex flex-col overflow-hidden">
            {/* Header */}
            <div className="bg-[#0F2942] text-white px-4 sm:px-5 py-3.5 flex items-center justify-between gap-3 shrink-0">
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="w-9 h-9 rounded-xl bg-amber-400 text-[#0F2942] flex items-center justify-center shrink-0">
                  <Bot className="w-5 h-5" />
                </span>
                <div className="min-w-0">
                  <h2 className="text-sm sm:text-base font-bold truncate">
                    {isKn
                      ? 'AI ಸಹಾಯ ಮತ್ತು ಅನಿಮೇಟೆಡ್ ವಿಡಿಯೋ ಮಾರ್ಗದರ್ಶಿ'
                      : 'AI Help Assistant & Animated Video Guides'}
                  </h2>
                  <p className="text-[11px] text-amber-200 truncate">
                    Tax Calculator by S R Angadi · {isKn ? 'ಕನ್ನಡ & English ಬೆಂಬಲ' : 'Kannada & English Support'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close"
                className="min-w-[38px] min-h-[38px] rounded-xl bg-white/10 hover:bg-white/20 text-white flex items-center justify-center shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* 2 Clear Tabs: Ask AI vs Animated Video Tutorials */}
            <div className="px-4 sm:px-5 pt-3 pb-2 bg-slate-50 border-b border-slate-200 flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setActiveTab('chat')}
                className={`flex-1 min-h-[42px] px-3 py-2 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-2 transition-colors ${
                  activeTab === 'chat'
                    ? 'bg-[#0F2942] text-white shadow-xs'
                    : 'bg-white text-slate-700 border border-slate-300 hover:bg-slate-100'
                }`}
              >
                <MessageSquare className="w-4 h-4" />
                <span>{isKn ? 'AI ಪ್ರಶ್ನೆ-ಉತ್ತರ (Ask AI)' : 'Ask AI Assistant'}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  stopSpeaking();
                  setActiveTab('videos');
                }}
                className={`flex-1 min-h-[42px] px-3 py-2 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-2 transition-colors ${
                  activeTab === 'videos'
                    ? 'bg-[#C2410C] text-white shadow-xs'
                    : 'bg-white text-slate-700 border border-slate-300 hover:bg-slate-100'
                }`}
              >
                <PlayCircle className="w-4 h-4" />
                <span>{isKn ? 'ವಿಡಿಯೋ ಮಾರ್ಗದರ್ಶಿ (2 ವಿಡಿಯೋಗಳು)' : 'Animated Video Guides (2)'}</span>
              </button>
            </div>

            {/* Body */}
            {activeTab === 'videos' ? (
              <div className="flex-1 overflow-y-auto p-4 sm:p-5 bg-slate-50/50">
                <AnimatedTutorialPlayer
                  initialVideoId={selectedVideoId}
                  initialLanguage={language}
                  onNavigateModule={handleJumpToModule}
                />
              </div>
            ) : (
              <div className="flex-1 flex flex-col min-h-0">
                {/* Quick Help Question Chips */}
                <div className="px-4 sm:px-5 py-2.5 bg-white border-b border-slate-100 flex items-center gap-1.5 overflow-x-auto shrink-0">
                  <HelpCircle className="w-4 h-4 text-[#C2410C] shrink-0" />
                  {QUICK_HELP_PROMPTS.map((qp) => (
                    <button
                      key={qp.id}
                      type="button"
                      disabled={busy}
                      onClick={() => void sendQuestion(isKn ? qp.questionKn : qp.questionEn)}
                      className="shrink-0 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-[#0F2942] hover:text-white text-slate-800 text-[11px] font-semibold transition-colors"
                    >
                      {isKn ? qp.labelKn : qp.labelEn}
                    </button>
                  ))}
                </div>

                {/* Chat Messages */}
                <div className="flex-1 overflow-y-auto px-4 sm:px-5 py-4 space-y-3 bg-slate-50/60">
                  {messages.map((msg) => {
                    const isUser = msg.role === 'user';
                    return (
                      <div
                        key={msg.id}
                        className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}
                      >
                        <div
                          className={`max-w-[88%] rounded-2xl px-4 py-3 text-xs sm:text-sm leading-relaxed space-y-2 ${
                            isUser
                              ? 'bg-[#0F2942] text-white rounded-br-sm'
                              : 'bg-white text-slate-900 border border-slate-200 rounded-bl-sm shadow-2xs'
                          }`}
                        >
                          <p className="whitespace-pre-line">{msg.text}</p>

                          {!isUser && (
                            <div className="pt-1.5 border-t border-slate-100 flex flex-wrap items-center gap-2">
                              <button
                                type="button"
                                onClick={() => void handleReadAloud(msg)}
                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-[11px] font-semibold"
                              >
                                {speakingMsgId === msg.id ? (
                                  <>
                                    <VolumeX className="w-3.5 h-3.5 text-red-600" />
                                    <span>{isKn ? 'ನಿಲ್ಲಿಸಿ' : 'Stop Voice'}</span>
                                  </>
                                ) : (
                                  <>
                                    <Volume2 className="w-3.5 h-3.5 text-[#0F2942]" />
                                    <span>{isKn ? 'ಧ್ವನಿ ಕೇಳಿ' : 'Listen'}</span>
                                  </>
                                )}
                              </button>

                              {msg.recommendedVideo && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    stopSpeaking();
                                    setSelectedVideoId(msg.recommendedVideo!);
                                    setActiveTab('videos');
                                  }}
                                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-100 hover:bg-amber-200 text-amber-950 text-[11px] font-bold"
                                >
                                  <PlayCircle className="w-3.5 h-3.5" />
                                  <span>
                                    {msg.recommendedVideo === 'salary_guide'
                                      ? isKn
                                        ? 'ವೇತನ ಪಟ್ಟಿ ವಿಡಿಯೋ ನೋಡಿ'
                                        : 'Watch Salary Video'
                                      : isKn
                                        ? 'ಫಾರಂ 16 & ಒಂದೇ PDF ವಿಡಿಯೋ ನೋಡಿ'
                                        : 'Watch Form 16 Video'}
                                  </span>
                                </button>
                              )}

                              {msg.recommendedModule && (
                                <button
                                  type="button"
                                  onClick={() => handleJumpToModule(msg.recommendedModule!)}
                                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#0F2942] hover:bg-[#163656] text-white text-[11px] font-semibold"
                                >
                                  <span>{isKn ? 'ಪುಟ ತೆರೆಯಿರಿ' : 'Open Page'}</span>
                                  <ArrowRight className="w-3 h-3 text-amber-300" />
                                </button>
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}

                  {busy && (
                    <div className="flex justify-start">
                      <div className="bg-white border border-slate-200 rounded-2xl px-4 py-3 text-xs text-slate-600 inline-flex items-center gap-2">
                        <Loader2 className="w-4 h-4 animate-spin text-[#0F2942]" />
                        <span>{isKn ? 'ಉತ್ತರ ಸಿದ್ಧವಾಗುತ್ತಿದೆ...' : 'Thinking...'}</span>
                      </div>
                    </div>
                  )}

                  {errorMsg && (
                    <div className="rounded-xl bg-red-50 border border-red-200 px-3.5 py-2.5 text-xs text-red-800">
                      {errorMsg}
                    </div>
                  )}

                  <div ref={chatEndRef} />
                </div>

                {/* Chat Input Form */}
                <form
                  onSubmit={handleSubmit}
                  className="p-3 sm:p-4 bg-white border-t border-slate-200 flex items-center gap-2 shrink-0"
                >
                  <input
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder={
                      isKn
                        ? 'ಈ ಆ್ಯಪ್ ಕುರಿತು ಕನ್ನಡ ಅಥವಾ ಇಂಗ್ಲಿಷ್‌ನಲ್ಲಿ ಪ್ರಶ್ನೆ ಕೇಳಿ...'
                        : 'Ask any question about this app in English or Kannada...'
                    }
                    className="flex-1 h-11 rounded-xl border border-slate-300 px-3.5 text-sm text-slate-900 focus:border-[#0F2942]"
                  />
                  <button
                    type="submit"
                    disabled={busy || !input.trim()}
                    aria-label="Send"
                    className="min-w-[46px] h-11 px-4 rounded-xl bg-[#0F2942] hover:bg-[#163656] disabled:opacity-50 text-white text-sm font-bold inline-flex items-center justify-center gap-1.5 shrink-0"
                  >
                    <Send className="w-4 h-4" />
                    <span className="hidden sm:inline">{isKn ? 'ಕಳುಹಿಸಿ' : 'Ask'}</span>
                  </button>
                </form>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
};
