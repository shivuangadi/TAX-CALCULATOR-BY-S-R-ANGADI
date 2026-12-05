import React, { useState } from 'react';
import { AlertCircle, CheckCircle2, LogOut, Shield } from 'lucide-react';
import {
  BELAGAVI_TALUKS,
  EMPLOYEE_CATEGORIES,
  KARNATAKA_DISTRICTS,
  USER_FIELD_LIMITS,
} from '../config/constants';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { validateUserProfileInput } from '../services/firestoreService';
import type { EmployeeCategory, Language, UserProfileInput } from '../types';
import { AppLogo } from '../components/AppLogo';

export const RegistrationPage: React.FC = () => {
  const { language, setLanguage, t } = useLanguage();
  const { firebaseUser, completeRegistration, signOutUser } = useAuth();

  const [form, setForm] = useState<UserProfileInput>({
    name: firebaseUser?.displayName ?? '',
    mobile: '',
    kgidNo: '',
    employeeCategory: 'govt_teacher',
    designation: '',
    department: '',
    district: 'Belagavi',
    taluk: '',
    schoolOrOffice: '',
    preferredLanguage: language,
  });

  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const isBelagavi = form.district === 'Belagavi';

  const handleFieldChange = <K extends keyof UserProfileInput>(
    key: K,
    value: UserProfileInput[K],
  ) => {
    setForm((prev) => {
      const next = { ...prev, [key]: value };
      if (key === 'district' && value !== 'Belagavi') {
        next.taluk = '';
      }
      return next;
    });
    setFieldErrors((prev) => {
      if (!prev[key]) return prev;
      const copy = { ...prev };
      delete copy[key];
      return copy;
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);

    const validation = validateUserProfileInput(form, language);
    if (!validation.valid) {
      setFieldErrors(validation.errors);
      return;
    }

    setSubmitting(true);
    try {
      await completeRegistration(form);
    } catch (err) {
      console.error('Registration failed:', err);
      setSubmitError(t.profile.saveError);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col">
      <header className="w-full bg-white border-b border-slate-200 px-4 sm:px-8 h-16 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <AppLogo size="sm" />
          <span className="text-sm sm:text-base font-bold text-[#0F2942] truncate">
            {t.app.title}
          </span>
        </div>

        <div className="inline-flex items-center p-0.5 rounded-lg bg-slate-100 border border-slate-200 shrink-0">
          <button
            type="button"
            onClick={() => {
              setLanguage('kn');
              handleFieldChange('preferredLanguage', 'kn');
            }}
            className={`min-h-[36px] px-3 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
              language === 'kn' ? 'bg-[#0F2942] text-white' : 'text-slate-600'
            }`}
          >
            ಕನ್ನಡ
          </button>
          <button
            type="button"
            onClick={() => {
              setLanguage('en');
              handleFieldChange('preferredLanguage', 'en');
            }}
            className={`min-h-[36px] px-3 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
              language === 'en' ? 'bg-[#0F2942] text-white' : 'text-slate-600'
            }`}
          >
            English
          </button>
        </div>
      </header>

      <main className="flex-1 w-full max-w-2xl mx-auto px-4 sm:px-6 py-8">
        <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8">
          <div className="pb-5 border-b border-slate-200">
            <p className="text-xs font-medium text-[#C2410C]">
              {t.app.region} · {t.app.attribution}
            </p>
            <h1 className="mt-1.5 text-xl sm:text-2xl font-bold text-slate-900">
              {t.registration.title}
            </h1>
            <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
              {t.registration.subtitle}
            </p>
          </div>

          <div className="mt-5 rounded-xl bg-slate-50 border border-slate-200 p-4 text-xs text-slate-700 leading-relaxed">
            {t.registration.newRecordNotice}
          </div>

          {submitError && (
            <div
              role="alert"
              className="mt-4 rounded-xl bg-red-50 border border-red-200 p-3.5 flex items-start gap-2.5 text-xs text-red-800"
            >
              <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
              <span>{submitError}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-5" noValidate>
            {/* Full Name + KGID No */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="reg-name" className="block text-sm font-medium text-slate-800">
                  {t.registration.fullName} <span className="text-red-600">*</span>
                </label>
                <input
                  id="reg-name"
                  type="text"
                  required
                  maxLength={USER_FIELD_LIMITS.nameMax}
                  value={form.name}
                  onChange={(e) => handleFieldChange('name', e.target.value)}
                  placeholder={t.registration.fullNamePlaceholder}
                  className="mt-1.5 w-full min-h-[44px] rounded-xl border border-slate-300 bg-white px-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0F2942]"
                />
                {fieldErrors.name && (
                  <p className="mt-1 text-xs text-red-700">{fieldErrors.name}</p>
                )}
              </div>

              <div>
                <label htmlFor="reg-kgid" className="block text-sm font-medium text-slate-800">
                  {language === 'kn' ? 'KGID ಸಂಖ್ಯೆ' : 'KGID Number'}{' '}
                  <span className="text-xs font-normal text-slate-500">
                    ({t.registration.optionalTag})
                  </span>
                </label>
                <input
                  id="reg-kgid"
                  type="text"
                  maxLength={32}
                  value={form.kgidNo ?? ''}
                  onChange={(e) => handleFieldChange('kgidNo', e.target.value.toUpperCase())}
                  placeholder={language === 'kn' ? 'ಉದಾ: 2285108' : 'e.g., 2285108'}
                  className="mt-1.5 w-full min-h-[44px] rounded-xl border border-slate-300 bg-white px-3.5 text-sm font-mono-tabular uppercase text-slate-900 placeholder:text-slate-400 focus:border-[#0F2942]"
                />
                {fieldErrors.kgidNo && (
                  <p className="mt-1 text-xs text-red-700">{fieldErrors.kgidNo}</p>
                )}
              </div>
            </div>

            {/* Verified Email (Read-only) + Optional Mobile */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="reg-email" className="block text-sm font-medium text-slate-800">
                  {t.registration.email}
                </label>
                <input
                  id="reg-email"
                  type="email"
                  readOnly
                  value={firebaseUser?.email ?? ''}
                  className="mt-1.5 w-full min-h-[44px] rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-sm text-slate-600 cursor-not-allowed"
                />
                <p className="mt-1 text-[11px] text-slate-500">{t.registration.emailReadOnlyNote}</p>
              </div>

              <div>
                <label htmlFor="reg-mobile" className="block text-sm font-medium text-slate-800">
                  {t.registration.mobile}{' '}
                  <span className="text-xs font-normal text-slate-500">
                    ({t.registration.optionalTag})
                  </span>
                </label>
                <input
                  id="reg-mobile"
                  type="tel"
                  maxLength={USER_FIELD_LIMITS.mobileMax}
                  value={form.mobile}
                  onChange={(e) => handleFieldChange('mobile', e.target.value)}
                  placeholder={t.registration.mobilePlaceholder}
                  className="mt-1.5 w-full min-h-[44px] rounded-xl border border-slate-300 bg-white px-3.5 text-sm text-slate-900 font-mono-tabular placeholder:text-slate-400 focus:border-[#0F2942]"
                />
                {fieldErrors.mobile && (
                  <p className="mt-1 text-xs text-red-700">{fieldErrors.mobile}</p>
                )}
              </div>
            </div>

            {/* Employee Category */}
            <div>
              <label htmlFor="reg-category" className="block text-sm font-medium text-slate-800">
                {t.registration.employeeCategory} <span className="text-red-600">*</span>
              </label>
              <select
                id="reg-category"
                value={form.employeeCategory}
                onChange={(e) =>
                  handleFieldChange('employeeCategory', e.target.value as EmployeeCategory)
                }
                className="mt-1.5 w-full min-h-[44px] rounded-xl border border-slate-300 bg-white px-3.5 text-sm text-slate-900 focus:border-[#0F2942]"
              >
                {EMPLOYEE_CATEGORIES.map((cat) => (
                  <option key={cat.value} value={cat.value}>
                    {language === 'kn' ? cat.labelKn : cat.labelEn}
                  </option>
                ))}
              </select>
            </div>

            {/* Designation & Department */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="reg-designation"
                  className="block text-sm font-medium text-slate-800"
                >
                  {t.registration.designation} <span className="text-red-600">*</span>
                </label>
                <input
                  id="reg-designation"
                  type="text"
                  required
                  maxLength={USER_FIELD_LIMITS.designationMax}
                  value={form.designation}
                  onChange={(e) => handleFieldChange('designation', e.target.value)}
                  placeholder={t.registration.designationPlaceholder}
                  className="mt-1.5 w-full min-h-[44px] rounded-xl border border-slate-300 bg-white px-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0F2942]"
                />
                {fieldErrors.designation && (
                  <p className="mt-1 text-xs text-red-700">{fieldErrors.designation}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="reg-department"
                  className="block text-sm font-medium text-slate-800"
                >
                  {t.registration.department} <span className="text-red-600">*</span>
                </label>
                <input
                  id="reg-department"
                  type="text"
                  required
                  maxLength={USER_FIELD_LIMITS.departmentMax}
                  value={form.department}
                  onChange={(e) => handleFieldChange('department', e.target.value)}
                  placeholder={t.registration.departmentPlaceholder}
                  className="mt-1.5 w-full min-h-[44px] rounded-xl border border-slate-300 bg-white px-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0F2942]"
                />
                {fieldErrors.department && (
                  <p className="mt-1 text-xs text-red-700">{fieldErrors.department}</p>
                )}
              </div>
            </div>

            {/* District & Taluk */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="reg-district" className="block text-sm font-medium text-slate-800">
                  {t.registration.district} <span className="text-red-600">*</span>
                </label>
                <select
                  id="reg-district"
                  value={form.district}
                  onChange={(e) => handleFieldChange('district', e.target.value)}
                  className="mt-1.5 w-full min-h-[44px] rounded-xl border border-slate-300 bg-white px-3.5 text-sm text-slate-900 focus:border-[#0F2942]"
                >
                  {KARNATAKA_DISTRICTS.map((dist) => (
                    <option key={dist.value} value={dist.value}>
                      {language === 'kn' ? dist.labelKn : dist.labelEn}
                    </option>
                  ))}
                </select>
                {fieldErrors.district && (
                  <p className="mt-1 text-xs text-red-700">{fieldErrors.district}</p>
                )}
              </div>

              <div>
                <label htmlFor="reg-taluk" className="block text-sm font-medium text-slate-800">
                  {t.registration.taluk}{' '}
                  <span className="text-xs font-normal text-slate-500">
                    ({t.registration.optionalTag})
                  </span>
                </label>
                {isBelagavi ? (
                  <select
                    id="reg-taluk"
                    value={form.taluk}
                    onChange={(e) => handleFieldChange('taluk', e.target.value)}
                    className="mt-1.5 w-full min-h-[44px] rounded-xl border border-slate-300 bg-white px-3.5 text-sm text-slate-900 focus:border-[#0F2942]"
                  >
                    <option value="">{t.registration.talukSelectPlaceholder}</option>
                    {BELAGAVI_TALUKS.map((tk) => (
                      <option key={tk.value} value={tk.value}>
                        {language === 'kn' ? tk.labelKn : tk.labelEn}
                      </option>
                    ))}
                  </select>
                ) : (
                  <input
                    id="reg-taluk"
                    type="text"
                    maxLength={USER_FIELD_LIMITS.talukMax}
                    value={form.taluk}
                    onChange={(e) => handleFieldChange('taluk', e.target.value)}
                    placeholder={t.registration.talukOtherPlaceholder}
                    className="mt-1.5 w-full min-h-[44px] rounded-xl border border-slate-300 bg-white px-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0F2942]"
                  />
                )}
              </div>
            </div>

            {/* School / Office Name */}
            <div>
              <label htmlFor="reg-office" className="block text-sm font-medium text-slate-800">
                {t.registration.schoolOrOffice}{' '}
                <span className="text-xs font-normal text-slate-500">
                  ({t.registration.optionalTag})
                </span>
              </label>
              <input
                id="reg-office"
                type="text"
                maxLength={USER_FIELD_LIMITS.schoolOrOfficeMax}
                value={form.schoolOrOffice}
                onChange={(e) => handleFieldChange('schoolOrOffice', e.target.value)}
                placeholder={t.registration.schoolOrOfficePlaceholder}
                className="mt-1.5 w-full min-h-[44px] rounded-xl border border-slate-300 bg-white px-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0F2942]"
              />
              {fieldErrors.schoolOrOffice && (
                <p className="mt-1 text-xs text-red-700">{fieldErrors.schoolOrOffice}</p>
              )}
            </div>

            {/* Preferred Language */}
            <div>
              <span className="block text-sm font-medium text-slate-800">
                {t.registration.preferredLanguage}
              </span>
              <div className="mt-1.5 flex items-center gap-3">
                {(['kn', 'en'] as Language[]).map((langOption) => (
                  <button
                    key={langOption}
                    type="button"
                    onClick={() => {
                      handleFieldChange('preferredLanguage', langOption);
                      setLanguage(langOption);
                    }}
                    className={`min-h-[44px] px-4 rounded-xl border text-sm font-medium transition-colors ${
                      form.preferredLanguage === langOption
                        ? 'border-[#0F2942] bg-[#0F2942] text-white'
                        : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    {langOption === 'kn' ? 'ಕನ್ನಡ' : 'English'}
                  </button>
                ))}
              </div>
            </div>

            {/* Privacy Assurance */}
            <div className="rounded-xl bg-emerald-50/70 border border-emerald-200 p-4 flex items-start gap-3 text-xs text-emerald-950 leading-relaxed">
              <Shield className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
              <span>{t.registration.privacyAssurance}</span>
            </div>

            {/* Actions */}
            <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <button
                type="submit"
                disabled={submitting}
                className="flex-1 min-h-[48px] px-5 py-3 rounded-xl bg-[#0F2942] text-white text-sm font-semibold hover:bg-[#163656] disabled:opacity-60 transition-colors flex items-center justify-center gap-2"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>{submitting ? t.registration.submitting : t.registration.submitButton}</span>
              </button>
              <button
                type="button"
                onClick={() => void signOutUser()}
                className="min-h-[48px] px-4 py-3 rounded-xl border border-slate-300 bg-white text-slate-700 text-sm font-medium hover:bg-slate-50 transition-colors flex items-center justify-center gap-2"
              >
                <LogOut className="w-4 h-4" />
                <span>{t.registration.cancelAndSignOut}</span>
              </button>
            </div>
          </form>
        </div>
      </main>
    </div>
  );
};
