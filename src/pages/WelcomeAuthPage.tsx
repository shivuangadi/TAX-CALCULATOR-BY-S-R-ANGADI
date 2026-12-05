import React, { useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  IdCard,
  KeyRound,
  Lock,
  ShieldCheck,
  Trash2,
  UserPlus,
} from 'lucide-react';
import {
  BELAGAVI_TALUKS,
  EMPLOYEE_CATEGORIES,
  KARNATAKA_DISTRICTS,
  USER_FIELD_LIMITS,
} from '../config/constants';
import { normalizeKgidNo, useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { validateUserProfileInput } from '../services/firestoreService';
import type { EmployeeCategory } from '../types';
import { AppLogo } from '../components/AppLogo';
import { PWAInstallButton } from '../components/PWAInstallButton';

type AuthTab = 'login' | 'register';

export const WelcomeAuthPage: React.FC = () => {
  const { language, setLanguage, t } = useLanguage();
  const isKn = language === 'kn';
  const {
    signInWithGoogle,
    loginWithKgid,
    registerWithKgid,
    signInWithKgid,
    savedKgidProfiles,
    removeSavedKgidProfile,
    enterGuestMode,
    authError,
    isSigningIn,
    clearAuthError,
  } = useAuth();

  const [backdropFailed, setBackdropFailed] = useState(false);
  const [activeTab, setActiveTab] = useState<AuthTab>('login');

  // Login form state (Username = KGID No, Password = KGID No)
  const [loginUsername, setLoginUsername] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);
  const [loginSuggestRegister, setLoginSuggestRegister] = useState(false);

  // Register New Employee form state (KGID No as Username & Password + Employee Details)
  const [regKgid, setRegKgid] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [showRegPassword, setShowRegPassword] = useState(false);
  const [regName, setRegName] = useState('');
  const [regEmployeeCategory, setRegEmployeeCategory] = useState<EmployeeCategory>('govt_teacher');
  const [regDesignation, setRegDesignation] = useState('');
  const [regDepartment, setRegDepartment] = useState(
    isKn ? 'ಶಾಲಾ ಶಿಕ್ಷಣ ಇಲಾಖೆ' : 'School Education',
  );
  const [regDistrict, setRegDistrict] = useState('Belagavi');
  const [regTaluk, setRegTaluk] = useState('');
  const [regSchoolOrOffice, setRegSchoolOrOffice] = useState('');
  const [regMobile, setRegMobile] = useState('');
  const [regErrors, setRegErrors] = useState<Record<string, string>>({});
  const [regError, setRegError] = useState<string | null>(null);
  const [regSuggestLogin, setRegSuggestLogin] = useState(false);

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError(null);
    setLoginSuggestRegister(false);

    const cleanUser = normalizeKgidNo(loginUsername);
    const cleanPass = normalizeKgidNo(loginPassword);

    if (cleanUser.length < 3) {
      setLoginError(
        isKn
          ? 'ದಯವಿಟ್ಟು ಸರಿಯಾದ KGID ಸಂಖ್ಯೆಯನ್ನು ನಮೂದಿಸಿ (ಕನಿಷ್ಠ 3 ಅಂಕಿಗಳು/ಅಕ್ಷರಗಳು).'
          : 'Please enter a valid KGID Number (at least 3 characters).',
      );
      return;
    }

    if (cleanPass !== cleanUser) {
      setLoginError(
        isKn
          ? 'ಪಾಸ್‌ವರ್ಡ್ ಕೂಡ ನಿಮ್ಮ KGID ಸಂಖ್ಯೆಯೇ ಆಗಿರಬೇಕು (Username ಮತ್ತು Password ಒಂದೇ ಆಗಿರಬೇಕು).'
          : 'Password must match your KGID Number (KGID No is both Username and Password).',
      );
      return;
    }

    const result = await loginWithKgid(cleanUser, cleanPass);
    if (!result.ok) {
      setLoginError(
        result.error ||
          (isKn ? 'ಲಾಗಿನ್ ಆಗಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ.' : 'Unable to sign in. Please check your KGID No.'),
      );
      setLoginSuggestRegister(Boolean(result.notRegistered));
    }
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setRegError(null);
    setRegErrors({});
    setRegSuggestLogin(false);

    const cleanKgid = normalizeKgidNo(regKgid);
    const cleanPass = normalizeKgidNo(regPassword);
    const nextErrors: Record<string, string> = {};

    if (cleanKgid.length < 3) {
      nextErrors.kgidNo = isKn
        ? 'ಸರಿಯಾದ KGID ಸಂಖ್ಯೆಯನ್ನು ನಮೂದಿಸಿ (ಕನಿಷ್ಠ 3 ಅಂಕಿಗಳು/ಅಕ್ಷರಗಳು).'
        : 'Enter a valid KGID Number (at least 3 characters).';
    }
    if (cleanPass !== cleanKgid) {
      nextErrors.password = isKn
        ? 'ಪಾಸ್‌ವರ್ಡ್ ನಿಮ್ಮ KGID ಸಂಖ್ಯೆಗೆ ಸಮನಾಗಿರಬೇಕು.'
        : 'Password must match your KGID Number exactly.';
    }

    const profileValidation = validateUserProfileInput(
      {
        name: regName,
        mobile: regMobile,
        kgidNo: cleanKgid,
        employeeCategory: regEmployeeCategory,
        designation: regDesignation,
        department: regDepartment,
        district: regDistrict,
        taluk: regTaluk,
        schoolOrOffice: regSchoolOrOffice,
        preferredLanguage: language,
      },
      language,
    );

    const combinedErrors = { ...profileValidation.errors, ...nextErrors };
    if (Object.keys(combinedErrors).length > 0) {
      setRegErrors(combinedErrors);
      return;
    }

    const result = await registerWithKgid({
      kgidNo: cleanKgid,
      password: cleanPass,
      name: regName.trim(),
      mobile: regMobile.trim(),
      employeeCategory: regEmployeeCategory,
      designation: regDesignation.trim(),
      department: regDepartment.trim(),
      district: regDistrict,
      taluk: regTaluk.trim(),
      schoolOrOffice: regSchoolOrOffice.trim(),
      preferredLanguage: language,
    });

    if (!result.ok) {
      setRegError(
        result.error ||
          (isKn ? 'ನೋಂದಣಿ ವಿಫಲವಾಗಿದೆ.' : 'Registration failed. Please try again.'),
      );
      setRegSuggestLogin(Boolean(result.alreadyRegistered));
    }
  };

  const switchToRegisterWithKgid = (prefillKgid?: string) => {
    if (prefillKgid) {
      const clean = normalizeKgidNo(prefillKgid);
      setRegKgid(clean);
      setRegPassword(clean);
    }
    setLoginError(null);
    setLoginSuggestRegister(false);
    setRegError(null);
    setRegErrors({});
    setActiveTab('register');
  };

  const switchToLoginWithKgid = (prefillKgid?: string) => {
    if (prefillKgid) {
      const clean = normalizeKgidNo(prefillKgid);
      setLoginUsername(clean);
      setLoginPassword(clean);
    }
    setRegError(null);
    setRegSuggestLogin(false);
    setLoginError(null);
    setActiveTab('login');
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col">
      {/* Clean Single-Row Top Bar */}
      <header className="w-full bg-white border-b border-slate-200 px-4 sm:px-8 h-16 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <AppLogo size="sm" />
          <span className="text-sm sm:text-base font-bold text-[#0F2942] truncate">
            {t.app.title}
          </span>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <div className="hidden sm:block">
            <PWAInstallButton variant="compact" />
          </div>
          <div
            className="inline-flex items-center p-0.5 rounded-lg bg-slate-100 border border-slate-200 shrink-0"
            role="group"
            aria-label="Language switcher"
          >
            <button
              type="button"
              onClick={() => setLanguage('kn')}
              className={`min-h-[36px] px-3 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                language === 'kn'
                  ? 'bg-[#0F2942] text-white'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              ಕನ್ನಡ
            </button>
            <button
              type="button"
              onClick={() => setLanguage('en')}
              className={`min-h-[36px] px-3 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                language === 'en'
                  ? 'bg-[#0F2942] text-white'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              English
            </button>
          </div>
        </div>
      </header>

      {/* Main Split Workspace */}
      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-8 py-6 lg:py-10 flex items-center">
        <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-7 items-stretch">
          {/* Left Column: Dignified Civic Context & Heritage Visual */}
          <section className="lg:col-span-6 relative rounded-2xl overflow-hidden border border-slate-200 bg-[#0F2942] text-white flex flex-col justify-between min-h-[340px] lg:min-h-[580px]">
            {!backdropFailed ? (
              <img
                src="/src/assets/images/welcome_civic_backdrop_1796046035574.jpg"
                alt="Karnataka Civic Heritage Colonnade"
                referrerPolicy="no-referrer"
                onError={() => setBackdropFailed(true)}
                className="absolute inset-0 w-full h-full object-cover opacity-35"
              />
            ) : (
              <div
                className="absolute inset-0 bg-gradient-to-br from-[#0F2942] via-[#163656] to-[#0B1E33]"
                aria-hidden="true"
              />
            )}
            <div
              className="absolute inset-0 bg-gradient-to-t from-[#0B1E33] via-[#0F2942]/80 to-[#0F2942]/55"
              aria-hidden="true"
            />

            <div className="relative z-10 p-6 sm:p-8 lg:p-10 flex flex-col justify-between h-full gap-8">
              <div>
                <p className="text-xs font-medium text-amber-300 tracking-wide">
                  {t.app.region} · {t.app.attribution}
                </p>
                <h1 className="mt-3 text-2xl sm:text-3xl lg:text-4xl font-bold text-white leading-tight [text-wrap:balance]">
                  {t.auth.welcomeHeadline}
                </h1>
                <p className="mt-4 text-sm sm:text-base text-slate-200 leading-relaxed max-w-xl">
                  {t.auth.welcomeSubtitle}
                </p>
              </div>

              <div className="pt-6 border-t border-white/15 grid grid-cols-1 sm:grid-cols-3 gap-5">
                <div>
                  <div className="flex items-center gap-2 text-amber-300 text-xs font-semibold">
                    <Lock className="w-4 h-4 shrink-0" />
                    <span>{t.auth.privacyPoint1Title}</span>
                  </div>
                  <p className="mt-1.5 text-xs text-slate-300 leading-relaxed">
                    {t.auth.privacyPoint1Desc}
                  </p>
                </div>
                <div>
                  <div className="flex items-center gap-2 text-amber-300 text-xs font-semibold">
                    <ShieldCheck className="w-4 h-4 shrink-0" />
                    <span>{t.auth.privacyPoint2Title}</span>
                  </div>
                  <p className="mt-1.5 text-xs text-slate-300 leading-relaxed">
                    {t.auth.privacyPoint2Desc}
                  </p>
                </div>
                <div>
                  <div className="flex items-center gap-2 text-amber-300 text-xs font-semibold">
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    <span>{t.auth.privacyPoint3Title}</span>
                  </div>
                  <p className="mt-1.5 text-xs text-slate-300 leading-relaxed">
                    {t.auth.privacyPoint3Desc}
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* Right Column: KGID Employee Login & New User Registration + Admin Google Sign-In */}
          <section className="lg:col-span-6 bg-white border border-slate-200 rounded-2xl p-5 sm:p-7 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <AppLogo size="md" />
                  <div className="min-w-0">
                    <p className="text-xs text-slate-500 font-medium">
                      FY 2026-27 · AY 2027-28
                    </p>
                    <h2 className="text-base sm:text-lg font-bold text-slate-900 truncate">
                      {isKn ? 'KGID ನೌಕರರ ಪೋರ್ಟಲ್' : 'KGID Employee Portal'}
                    </h2>
                  </div>
                </div>
              </div>

              {/* Segmented Tab Switcher: Employee Login vs Register New User */}
              <div
                className="mt-5 grid grid-cols-2 p-1 rounded-xl bg-slate-100 border border-slate-200"
                role="tablist"
                aria-label={isKn ? 'ಲಾಗಿನ್ ಅಥವಾ ನೋಂದಣಿ' : 'Login or Registration'}
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'login'}
                  onClick={() => switchToLoginWithKgid()}
                  className={`min-h-[42px] px-3 rounded-lg text-xs sm:text-sm font-semibold transition-colors flex items-center justify-center gap-1.5 ${
                    activeTab === 'login'
                      ? 'bg-[#0F2942] text-white shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <IdCard className="w-4 h-4 shrink-0" />
                  <span>{isKn ? 'KGID ಲಾಗಿನ್' : 'Employee Login'}</span>
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'register'}
                  onClick={() => switchToRegisterWithKgid()}
                  className={`min-h-[42px] px-3 rounded-lg text-xs sm:text-sm font-semibold transition-colors flex items-center justify-center gap-1.5 ${
                    activeTab === 'register'
                      ? 'bg-[#C2410C] text-white shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <UserPlus className="w-4 h-4 shrink-0" />
                  <span>{isKn ? 'ಹೊಸ ನೌಕರರ ನೋಂದಣಿ' : 'Register New User'}</span>
                </button>
              </div>

              {/* TAB 1: EMPLOYEE LOGIN (Username = KGID No, Password = KGID No) */}
              {activeTab === 'login' ? (
                <form
                  onSubmit={(e) => void handleLoginSubmit(e)}
                  className="mt-4 rounded-2xl border border-slate-200 bg-slate-50/75 p-4 space-y-3.5"
                >
                  <div className="rounded-xl bg-amber-50/90 border border-amber-200 px-3 py-2 text-[11.5px] text-amber-950 leading-relaxed flex items-start gap-2">
                    <KeyRound className="w-4 h-4 text-[#C2410C] shrink-0 mt-0.5" />
                    <span>
                      {isKn
                        ? 'ನಿಮ್ಮ KGID ಸಂಖ್ಯೆಯೇ Username (ಬಳಕೆದಾರ ಹೆಸರು) ಮತ್ತು Password (ಪಾಸ್‌ವರ್ಡ್) ಎರಡೂ ಆಗಿರುತ್ತದೆ. ನಿಮ್ಮ ಎಲ್ಲಾ ವೇತನ, ತೆರಿಗೆ ಮತ್ತು ಫಾರಂ 16 ಮಾಹಿತಿ KGID ಸಂಖ್ಯೆಯ ಆಧಾರದಲ್ಲಿ ಉಳಿಯುತ್ತದೆ.'
                        : 'Your KGID Number is both your Username and Password. All employee particulars, salary sheet, tax calculations, and Form 16 data are saved under your KGID No.'}
                    </span>
                  </div>

                  <div>
                    <label
                      htmlFor="login-kgid-username"
                      className="block text-xs font-semibold text-slate-800 mb-1"
                    >
                      {isKn ? 'Username (KGID ಸಂಖ್ಯೆ)' : 'Username (KGID No)'}{' '}
                      <span className="text-red-600">*</span>
                    </label>
                    <input
                      id="login-kgid-username"
                      type="text"
                      autoComplete="username"
                      required
                      value={loginUsername}
                      onChange={(e) => {
                        setLoginUsername(e.target.value.toUpperCase());
                        if (loginError) setLoginError(null);
                      }}
                      placeholder={isKn ? 'ಉದಾ: 2285108' : 'e.g., 2285108'}
                      className="w-full h-11 rounded-xl border border-slate-300 bg-white px-3.5 text-sm font-mono-tabular font-semibold uppercase text-slate-900 focus:border-[#0F2942]"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="login-kgid-password"
                      className="block text-xs font-semibold text-slate-800 mb-1"
                    >
                      {isKn ? 'Password (ನಿಮ್ಮ KGID ಸಂಖ್ಯೆ)' : 'Password (Same KGID No)'}{' '}
                      <span className="text-red-600">*</span>
                    </label>
                    <div className="relative">
                      <input
                        id="login-kgid-password"
                        type={showLoginPassword ? 'text' : 'password'}
                        autoComplete="current-password"
                        required
                        value={loginPassword}
                        onChange={(e) => {
                          setLoginPassword(e.target.value.toUpperCase());
                          if (loginError) setLoginError(null);
                        }}
                        placeholder={isKn ? 'ಅದೇ KGID ಸಂಖ್ಯೆ ನಮೂದಿಸಿ' : 'Enter same KGID No'}
                        className="w-full h-11 rounded-xl border border-slate-300 bg-white pl-3.5 pr-11 text-sm font-mono-tabular font-semibold uppercase text-slate-900 focus:border-[#0F2942]"
                      />
                      <button
                        type="button"
                        onClick={() => setShowLoginPassword((prev) => !prev)}
                        aria-label={showLoginPassword ? 'Hide password' : 'Show password'}
                        className="absolute inset-y-0 right-0 px-3 text-slate-500 hover:text-slate-800"
                      >
                        {showLoginPassword ? (
                          <EyeOff className="w-4 h-4" />
                        ) : (
                          <Eye className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                  </div>

                  {loginError && (
                    <div
                      role="alert"
                      className="rounded-xl bg-red-50 border border-red-200 p-3 text-xs text-red-800 space-y-2"
                    >
                      <p className="leading-relaxed">{loginError}</p>
                      {loginSuggestRegister && (
                        <button
                          type="button"
                          onClick={() => switchToRegisterWithKgid(loginUsername)}
                          className="inline-flex items-center gap-1.5 font-semibold text-[#C2410C] underline"
                        >
                          <UserPlus className="w-3.5 h-3.5" />
                          <span>
                            {isKn
                              ? `KGID ${normalizeKgidNo(loginUsername)} ಹೊಸದಾಗಿ ನೋಂದಾಯಿಸಿ →`
                              : `Register KGID ${normalizeKgidNo(loginUsername)} now →`}
                          </span>
                        </button>
                      )}
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={isSigningIn}
                    className="w-full min-h-[46px] px-4 py-2.5 rounded-xl bg-[#C2410C] text-white text-sm font-semibold hover:bg-[#9A3412] disabled:opacity-60 transition-colors flex items-center justify-center gap-2"
                  >
                    <span>
                      {isSigningIn
                        ? isKn
                          ? 'ಲಾಗಿನ್ ಆಗುತ್ತಿದೆ...'
                          : 'Signing in...'
                        : isKn
                          ? 'KGID ಮೂಲಕ ಲಾಗಿನ್ ಆಗಿ'
                          : 'Login with KGID No'}
                    </span>
                    <ArrowRight className="w-4 h-4" />
                  </button>

                  {savedKgidProfiles.length > 0 && (
                    <div className="pt-3 border-t border-slate-200/80 space-y-1.5">
                      <p className="text-[11px] font-semibold text-slate-500">
                        {isKn
                          ? 'ಈ ಸಾಧನದಲ್ಲಿ ನೋಂದಾಯಿತ KGID ಖಾತೆಗಳು (ಒಂದು ಕ್ಲಿಕ್ ಲಾಗಿನ್):'
                          : 'Registered KGID Profiles on this device (1-tap login):'}
                      </p>
                      <div className="space-y-1.5 max-h-32 overflow-y-auto pr-0.5">
                        {savedKgidProfiles.map((item) => (
                          <div
                            key={item.kgidNo}
                            className="flex items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2"
                          >
                            <button
                              type="button"
                              disabled={isSigningIn}
                              onClick={() => void signInWithKgid(item.kgidNo)}
                              className="flex-1 text-left min-w-0 hover:text-[#0F2942]"
                            >
                              <span className="block text-xs font-bold font-mono-tabular text-[#0F2942]">
                                KGID: {item.kgidNo}
                                {item.name ? ` — ${item.name}` : ''}
                              </span>
                              {(item.designation || item.workPlace) && (
                                <span className="block text-[10.5px] text-slate-500 truncate">
                                  {[item.designation, item.workPlace].filter(Boolean).join(' · ')}
                                </span>
                              )}
                            </button>
                            <button
                              type="button"
                              onClick={() => removeSavedKgidProfile(item.kgidNo)}
                              aria-label={`Remove ${item.kgidNo}`}
                              className="p-1.5 text-slate-400 hover:text-red-600 transition-colors shrink-0"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </form>
              ) : (
                /* TAB 2: REGISTER NEW EMPLOYEE (KGID No as Username & Password) */
                <form
                  onSubmit={(e) => void handleRegisterSubmit(e)}
                  className="mt-4 rounded-2xl border border-slate-200 bg-slate-50/75 p-4 space-y-3"
                  noValidate
                >
                  <p className="text-[11.5px] text-slate-600 leading-relaxed">
                    {isKn
                      ? 'ಹೊಸ ನೌಕರರ ಖಾತೆ ರಚಿಸಿ. ನಿಮ್ಮ KGID ಸಂಖ್ಯೆಯೇ Username ಮತ್ತು Password ಆಗಿ ಉಳಿಯುತ್ತದೆ ಹಾಗೂ ಎಲ್ಲಾ ಡೇಟಾ KGID ಸಂಖ್ಯೆಯ ಆಧಾರದಲ್ಲಿ ಸುರಕ್ಷಿತವಾಗಿ ಉಳಿಯುತ್ತದೆ.'
                      : 'Register a new employee profile. Your KGID Number will serve as both Username and Password, and all your salary, tax, and Form 16 records will be saved by KGID No.'}
                  </p>

                  {/* KGID No (Username) & Confirm KGID No (Password) */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label
                        htmlFor="reg-kgid-username"
                        className="block text-xs font-semibold text-slate-800 mb-1"
                      >
                        {isKn ? 'KGID ಸಂಖ್ಯೆ (Username)' : 'KGID No (Username)'}{' '}
                        <span className="text-red-600">*</span>
                      </label>
                      <input
                        id="reg-kgid-username"
                        type="text"
                        required
                        maxLength={32}
                        value={regKgid}
                        onChange={(e) => {
                          setRegKgid(e.target.value.toUpperCase());
                          if (regErrors.kgidNo) {
                            setRegErrors((prev) => ({ ...prev, kgidNo: '' }));
                          }
                        }}
                        placeholder={isKn ? 'ಉದಾ: 2285108' : 'e.g., 2285108'}
                        className="w-full h-10 rounded-xl border border-slate-300 bg-white px-3 text-sm font-mono-tabular font-semibold uppercase text-slate-900 focus:border-[#0F2942]"
                      />
                      {regErrors.kgidNo && (
                        <p className="mt-1 text-[11px] text-red-700">{regErrors.kgidNo}</p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="reg-kgid-password"
                        className="block text-xs font-semibold text-slate-800 mb-1"
                      >
                        {isKn ? 'ಪಾಸ್‌ವರ್ಡ್ (ಅದೇ KGID ಸಂಖ್ಯೆ)' : 'Password (Repeat KGID No)'}{' '}
                        <span className="text-red-600">*</span>
                      </label>
                      <div className="relative">
                        <input
                          id="reg-kgid-password"
                          type={showRegPassword ? 'text' : 'password'}
                          required
                          maxLength={32}
                          value={regPassword}
                          onChange={(e) => {
                            setRegPassword(e.target.value.toUpperCase());
                            if (regErrors.password) {
                              setRegErrors((prev) => ({ ...prev, password: '' }));
                            }
                          }}
                          placeholder={isKn ? 'KGID ಮರುನಮೂದಿಸಿ' : 'Repeat KGID No'}
                          className="w-full h-10 rounded-xl border border-slate-300 bg-white pl-3 pr-10 text-sm font-mono-tabular font-semibold uppercase text-slate-900 focus:border-[#0F2942]"
                        />
                        <button
                          type="button"
                          onClick={() => setShowRegPassword((prev) => !prev)}
                          aria-label={showRegPassword ? 'Hide password' : 'Show password'}
                          className="absolute inset-y-0 right-0 px-2.5 text-slate-500 hover:text-slate-800"
                        >
                          {showRegPassword ? (
                            <EyeOff className="w-4 h-4" />
                          ) : (
                            <Eye className="w-4 h-4" />
                          )}
                        </button>
                      </div>
                      {regErrors.password && (
                        <p className="mt-1 text-[11px] text-red-700">{regErrors.password}</p>
                      )}
                    </div>
                  </div>

                  {/* Full Name + Category */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label
                        htmlFor="reg-emp-name"
                        className="block text-xs font-semibold text-slate-800 mb-1"
                      >
                        {t.registration.fullName} <span className="text-red-600">*</span>
                      </label>
                      <input
                        id="reg-emp-name"
                        type="text"
                        required
                        maxLength={USER_FIELD_LIMITS.nameMax}
                        value={regName}
                        onChange={(e) => setRegName(e.target.value)}
                        placeholder={t.registration.fullNamePlaceholder}
                        className="w-full h-10 rounded-xl border border-slate-300 bg-white px-3 text-sm text-slate-900 focus:border-[#0F2942]"
                      />
                      {regErrors.name && (
                        <p className="mt-1 text-[11px] text-red-700">{regErrors.name}</p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="reg-emp-category"
                        className="block text-xs font-semibold text-slate-800 mb-1"
                      >
                        {t.registration.employeeCategory}
                      </label>
                      <select
                        id="reg-emp-category"
                        value={regEmployeeCategory}
                        onChange={(e) => setRegEmployeeCategory(e.target.value as EmployeeCategory)}
                        className="w-full h-10 rounded-xl border border-slate-300 bg-white px-3 text-xs sm:text-sm text-slate-900 focus:border-[#0F2942]"
                      >
                        {EMPLOYEE_CATEGORIES.map((cat) => (
                          <option key={cat.value} value={cat.value}>
                            {isKn ? cat.labelKn : cat.labelEn}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Designation + Department */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label
                        htmlFor="reg-emp-designation"
                        className="block text-xs font-semibold text-slate-800 mb-1"
                      >
                        {t.registration.designation} <span className="text-red-600">*</span>
                      </label>
                      <input
                        id="reg-emp-designation"
                        type="text"
                        required
                        maxLength={USER_FIELD_LIMITS.designationMax}
                        value={regDesignation}
                        onChange={(e) => setRegDesignation(e.target.value)}
                        placeholder={t.registration.designationPlaceholder}
                        className="w-full h-10 rounded-xl border border-slate-300 bg-white px-3 text-sm text-slate-900 focus:border-[#0F2942]"
                      />
                      {regErrors.designation && (
                        <p className="mt-1 text-[11px] text-red-700">{regErrors.designation}</p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="reg-emp-department"
                        className="block text-xs font-semibold text-slate-800 mb-1"
                      >
                        {t.registration.department} <span className="text-red-600">*</span>
                      </label>
                      <input
                        id="reg-emp-department"
                        type="text"
                        required
                        maxLength={USER_FIELD_LIMITS.departmentMax}
                        value={regDepartment}
                        onChange={(e) => setRegDepartment(e.target.value)}
                        placeholder={t.registration.departmentPlaceholder}
                        className="w-full h-10 rounded-xl border border-slate-300 bg-white px-3 text-sm text-slate-900 focus:border-[#0F2942]"
                      />
                      {regErrors.department && (
                        <p className="mt-1 text-[11px] text-red-700">{regErrors.department}</p>
                      )}
                    </div>
                  </div>

                  {/* District + Taluk */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label
                        htmlFor="reg-emp-district"
                        className="block text-xs font-semibold text-slate-800 mb-1"
                      >
                        {t.registration.district} <span className="text-red-600">*</span>
                      </label>
                      <select
                        id="reg-emp-district"
                        value={regDistrict}
                        onChange={(e) => {
                          setRegDistrict(e.target.value);
                          if (e.target.value !== 'Belagavi') setRegTaluk('');
                        }}
                        className="w-full h-10 rounded-xl border border-slate-300 bg-white px-3 text-xs sm:text-sm text-slate-900 focus:border-[#0F2942]"
                      >
                        {KARNATAKA_DISTRICTS.map((dist) => (
                          <option key={dist.value} value={dist.value}>
                            {isKn ? dist.labelKn : dist.labelEn}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label
                        htmlFor="reg-emp-taluk"
                        className="block text-xs font-semibold text-slate-800 mb-1"
                      >
                        {t.registration.taluk}
                      </label>
                      {regDistrict === 'Belagavi' ? (
                        <select
                          id="reg-emp-taluk"
                          value={regTaluk}
                          onChange={(e) => setRegTaluk(e.target.value)}
                          className="w-full h-10 rounded-xl border border-slate-300 bg-white px-3 text-xs sm:text-sm text-slate-900 focus:border-[#0F2942]"
                        >
                          <option value="">{t.registration.talukSelectPlaceholder}</option>
                          {BELAGAVI_TALUKS.map((tk) => (
                            <option key={tk.value} value={tk.value}>
                              {isKn ? tk.labelKn : tk.labelEn}
                            </option>
                          ))}
                        </select>
                      ) : (
                        <input
                          id="reg-emp-taluk"
                          type="text"
                          maxLength={USER_FIELD_LIMITS.talukMax}
                          value={regTaluk}
                          onChange={(e) => setRegTaluk(e.target.value)}
                          placeholder={t.registration.talukOtherPlaceholder}
                          className="w-full h-10 rounded-xl border border-slate-300 bg-white px-3 text-sm text-slate-900 focus:border-[#0F2942]"
                        />
                      )}
                    </div>
                  </div>

                  {/* School/Office + Mobile */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label
                        htmlFor="reg-emp-office"
                        className="block text-xs font-semibold text-slate-800 mb-1"
                      >
                        {t.registration.schoolOrOffice}
                      </label>
                      <input
                        id="reg-emp-office"
                        type="text"
                        maxLength={USER_FIELD_LIMITS.schoolOrOfficeMax}
                        value={regSchoolOrOffice}
                        onChange={(e) => setRegSchoolOrOffice(e.target.value)}
                        placeholder={t.registration.schoolOrOfficePlaceholder}
                        className="w-full h-10 rounded-xl border border-slate-300 bg-white px-3 text-sm text-slate-900 focus:border-[#0F2942]"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="reg-emp-mobile"
                        className="block text-xs font-semibold text-slate-800 mb-1"
                      >
                        {t.registration.mobile}
                      </label>
                      <input
                        id="reg-emp-mobile"
                        type="tel"
                        maxLength={USER_FIELD_LIMITS.mobileMax}
                        value={regMobile}
                        onChange={(e) => setRegMobile(e.target.value)}
                        placeholder={t.registration.mobilePlaceholder}
                        className="w-full h-10 rounded-xl border border-slate-300 bg-white px-3 text-sm font-mono-tabular text-slate-900 focus:border-[#0F2942]"
                      />
                      {regErrors.mobile && (
                        <p className="mt-1 text-[11px] text-red-700">{regErrors.mobile}</p>
                      )}
                    </div>
                  </div>

                  {regError && (
                    <div
                      role="alert"
                      className="rounded-xl bg-red-50 border border-red-200 p-3 text-xs text-red-800 space-y-2"
                    >
                      <p className="leading-relaxed">{regError}</p>
                      {regSuggestLogin && (
                        <button
                          type="button"
                          onClick={() => switchToLoginWithKgid(regKgid)}
                          className="inline-flex items-center gap-1.5 font-semibold text-[#0F2942] underline"
                        >
                          <IdCard className="w-3.5 h-3.5" />
                          <span>
                            {isKn ? 'KGID ಲಾಗಿನ್ ಟ್ಯಾಬ್‌ಗೆ ಹೋಗಿ →' : 'Go to Employee Login →'}
                          </span>
                        </button>
                      )}
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={isSigningIn}
                    className="w-full min-h-[46px] px-4 py-2.5 rounded-xl bg-[#C2410C] text-white text-sm font-semibold hover:bg-[#9A3412] disabled:opacity-60 transition-colors flex items-center justify-center gap-2"
                  >
                    <UserPlus className="w-4 h-4" />
                    <span>
                      {isSigningIn
                        ? isKn
                          ? 'ನೋಂದಾಯಿಸಲಾಗುತ್ತಿದೆ...'
                          : 'Registering...'
                        : isKn
                          ? 'ನೋಂದಣಿ ಮಾಡಿ ಮತ್ತು ಪ್ರವೇಶಿಸಿ'
                          : 'Register & Open Workspace'}
                    </span>
                  </button>
                </form>
              )}

              {authError && (
                <div
                  role="alert"
                  className="mt-4 rounded-xl bg-red-50 border border-red-200 p-3.5 flex items-start gap-2.5 text-xs text-red-800"
                >
                  <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                  <div className="flex-1">
                    <p className="leading-relaxed">{authError}</p>
                    <button
                      type="button"
                      onClick={clearAuthError}
                      className="mt-1 font-semibold underline"
                    >
                      {t.settings.close}
                    </button>
                  </div>
                </div>
              )}

              {/* Admin / Google Sign-In + Guest Mode */}
              <div className="mt-4 space-y-2.5">
                <div className="relative flex items-center py-0.5">
                  <div className="flex-1 border-t border-slate-200" />
                  <span className="px-3 text-xs text-slate-400">
                    {isKn ? 'ಅಡ್ಮಿನ್ / ಗೂಗಲ್ ಲಾಗಿನ್' : 'Admin / Google Sign-In'}
                  </span>
                  <div className="flex-1 border-t border-slate-200" />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    disabled={isSigningIn}
                    onClick={() => void signInWithGoogle()}
                    className="min-h-[44px] px-4 py-2 rounded-xl bg-[#0F2942] text-white text-xs sm:text-sm font-semibold hover:bg-[#163656] disabled:opacity-60 transition-colors flex items-center justify-center gap-2 shadow-xs"
                  >
                    <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                      <path
                        fill="#FFFFFF"
                        d="M21.35 11.1h-9.18v2.98h5.27c-.23 1.48-1.71 4.35-5.27 4.35-3.17 0-5.76-2.63-5.76-5.87s2.59-5.87 5.76-5.87c1.81 0 3.02.77 3.71 1.43l2.53-2.44C16.79 4.17 14.69 3.25 12.17 3.25 7.1 3.25 3 7.35 3 12.42s4.1 9.17 9.17 9.17c5.29 0 8.8-3.72 8.8-8.96 0-.6-.06-1.06-.16-1.53z"
                      />
                    </svg>
                    <span className="truncate">
                      {isSigningIn
                        ? t.auth.signingIn
                        : isKn
                          ? 'ಅಡ್ಮಿನ್ / Google ಲಾಗಿನ್'
                          : 'Admin / Google Login'}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={enterGuestMode}
                    className="min-h-[44px] px-4 py-2 rounded-xl border border-slate-300 bg-white text-slate-700 text-xs sm:text-sm font-medium hover:bg-slate-50 transition-colors flex items-center justify-center gap-1.5"
                  >
                    <span className="truncate">{t.auth.continueAsGuest}</span>
                    <ArrowRight className="w-4 h-4 shrink-0" />
                  </button>
                </div>
              </div>
            </div>

            <div className="mt-5 pt-3.5 border-t border-slate-200 flex items-center justify-between gap-3 text-xs text-slate-500">
              <span>{t.app.attribution}</span>
              <span className="font-mono-tabular">FY 2026-27</span>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
};
