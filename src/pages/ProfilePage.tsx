import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Edit3,
  Lock,
  LogOut,
  Save,
  ShieldCheck,
  X,
} from 'lucide-react';
import {
  BELAGAVI_TALUKS,
  EMPLOYEE_CATEGORIES,
  KARNATAKA_DISTRICTS,
  USER_FIELD_LIMITS,
} from '../config/constants';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { validateUserProfileInput } from '../services/firestoreService';
import type { EmployeeCategory, UserProfileInput } from '../types';

export const ProfilePage: React.FC = () => {
  const { language, t } = useLanguage();
  const isKn = language === 'kn';
  const {
    authMode,
    profile,
    activeKgid,
    savedKgidProfiles,
    saveProfileUpdates,
    updateKgidProfileDetails,
    exitGuestMode,
    signOutUser,
  } = useAuth();

  const [isEditing, setIsEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const kgidInfo = activeKgid
    ? savedKgidProfiles.find((item) => item.kgidNo === activeKgid)
    : undefined;

  const [form, setForm] = useState<UserProfileInput>({
    name: profile?.name ?? kgidInfo?.name ?? '',
    mobile: profile?.mobile ?? kgidInfo?.mobile ?? '',
    kgidNo: profile?.kgidNo ?? activeKgid ?? '',
    employeeCategory: profile?.employeeCategory ?? kgidInfo?.employeeCategory ?? 'govt_teacher',
    designation: profile?.designation ?? kgidInfo?.designation ?? '',
    department: profile?.department ?? kgidInfo?.department ?? '',
    district: profile?.district ?? kgidInfo?.district ?? 'Belagavi',
    taluk: profile?.taluk ?? kgidInfo?.taluk ?? '',
    schoolOrOffice: profile?.schoolOrOffice ?? kgidInfo?.workPlace ?? '',
    preferredLanguage: profile?.preferredLanguage ?? language,
  });

  useEffect(() => {
    if (profile) {
      setForm({
        name: profile.name,
        mobile: profile.mobile ?? '',
        kgidNo: profile.kgidNo ?? activeKgid ?? '',
        employeeCategory: profile.employeeCategory,
        designation: profile.designation,
        department: profile.department,
        district: profile.district,
        taluk: profile.taluk ?? '',
        schoolOrOffice: profile.schoolOrOffice ?? '',
        preferredLanguage: profile.preferredLanguage,
      });
    } else if (authMode === 'kgid' && activeKgid) {
      setForm({
        name: kgidInfo?.name ?? '',
        mobile: kgidInfo?.mobile ?? '',
        kgidNo: activeKgid,
        employeeCategory: kgidInfo?.employeeCategory ?? 'govt_teacher',
        designation: kgidInfo?.designation ?? '',
        department: kgidInfo?.department ?? '',
        district: kgidInfo?.district ?? 'Belagavi',
        taluk: kgidInfo?.taluk ?? '',
        schoolOrOffice: kgidInfo?.workPlace ?? '',
        preferredLanguage: language,
      });
    }
  }, [profile, authMode, activeKgid, kgidInfo, language]);

  if (authMode === 'kgid' && activeKgid) {
    const handleKgidSave = (e: React.FormEvent) => {
      e.preventDefault();
      setStatusMessage(null);
      const validation = validateUserProfileInput(form, language);
      if (!validation.valid) {
        setFieldErrors(validation.errors);
        return;
      }
      updateKgidProfileDetails({
        name: form.name,
        mobile: form.mobile,
        employeeCategory: form.employeeCategory,
        designation: form.designation,
        department: form.department,
        district: form.district,
        taluk: form.taluk,
        workPlace: form.schoolOrOffice,
      });
      setIsEditing(false);
      setStatusMessage({ type: 'success', text: t.profile.savedSuccess });
    };

    return (
      <div className="max-w-3xl space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-[#0F2942] text-white flex items-center justify-center font-mono-tabular font-bold text-sm shrink-0">
              KGID
            </div>
            <div>
              <p className="text-xs font-semibold text-[#C2410C]">
                {isKn ? 'KGID ನೌಕರರ ಖಾತೆ ಸಕ್ರಿಯವಾಗಿದೆ' : 'KGID Employee Account Active'}
              </p>
              <h2 className="text-lg font-bold text-slate-900 font-mono-tabular">
                KGID: {activeKgid}
              </h2>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {!isEditing && (
              <button
                type="button"
                onClick={() => {
                  setStatusMessage(null);
                  setIsEditing(true);
                }}
                className="inline-flex items-center justify-center gap-2 min-h-[42px] px-4 py-2 rounded-xl bg-[#0F2942] text-white text-xs sm:text-sm font-semibold hover:bg-[#163656] transition-colors"
              >
                <Edit3 className="w-4 h-4" />
                <span>{t.profile.editButton}</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => void signOutUser()}
              className="inline-flex items-center justify-center gap-2 min-h-[42px] px-4 py-2 rounded-xl border border-red-200 bg-red-50 text-red-800 text-xs sm:text-sm font-semibold hover:bg-red-100 transition-colors"
            >
              <LogOut className="w-4 h-4" />
              <span>{isKn ? 'ಲಾಗ್ ಔಟ್ / ಹೊಸ ಬಳಕೆದಾರ' : 'Log Out / Switch User'}</span>
            </button>
          </div>
        </div>

        {statusMessage && (
          <div
            role="status"
            className="rounded-xl border bg-emerald-50 border-emerald-200 text-emerald-900 p-4 flex items-start gap-2.5 text-sm"
          >
            <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
            <span>{statusMessage.text}</span>
          </div>
        )}

        <section className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-100">
            <h3 className="text-sm font-bold text-slate-900">{t.profile.serviceInfoTitle}</h3>
            <span className="text-xs font-mono-tabular text-slate-500">
              Username &amp; Password: {activeKgid}
            </span>
          </div>

          {!isEditing ? (
            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-4 text-sm">
              <div>
                <dt className="text-xs text-slate-500">{isKn ? 'KGID ಸಂಖ್ಯೆ' : 'KGID Number'}</dt>
                <dd className="mt-1 font-mono-tabular font-semibold text-[#0F2942]">
                  {activeKgid}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">{t.registration.fullName}</dt>
                <dd className="mt-1 font-medium text-slate-900">
                  {kgidInfo?.name || t.profile.notProvided}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">{t.registration.designation}</dt>
                <dd className="mt-1 font-medium text-slate-900">
                  {kgidInfo?.designation || t.profile.notProvided}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">{t.registration.department}</dt>
                <dd className="mt-1 font-medium text-slate-900">
                  {kgidInfo?.department || t.profile.notProvided}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">{t.registration.schoolOrOffice}</dt>
                <dd className="mt-1 font-medium text-slate-900">
                  {kgidInfo?.workPlace || t.profile.notProvided}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">{t.registration.mobile}</dt>
                <dd className="mt-1 font-medium font-mono-tabular text-slate-900">
                  {kgidInfo?.mobile || t.profile.notProvided}
                </dd>
              </div>
            </dl>
          ) : (
            <form onSubmit={handleKgidSave} className="space-y-4" noValidate>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="kgid-prof-name" className="block text-sm font-medium text-slate-800">
                    {t.registration.fullName} <span className="text-red-600">*</span>
                  </label>
                  <input
                    id="kgid-prof-name"
                    type="text"
                    maxLength={USER_FIELD_LIMITS.nameMax}
                    value={form.name}
                    onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                    className="mt-1 w-full min-h-[42px] rounded-xl border border-slate-300 px-3.5 text-sm text-slate-900"
                  />
                  {fieldErrors.name && <p className="mt-1 text-xs text-red-700">{fieldErrors.name}</p>}
                </div>
                <div>
                  <label htmlFor="kgid-prof-mobile" className="block text-sm font-medium text-slate-800">
                    {t.registration.mobile}
                  </label>
                  <input
                    id="kgid-prof-mobile"
                    type="tel"
                    maxLength={USER_FIELD_LIMITS.mobileMax}
                    value={form.mobile}
                    onChange={(e) => setForm((p) => ({ ...p, mobile: e.target.value }))}
                    className="mt-1 w-full min-h-[42px] rounded-xl border border-slate-300 px-3.5 text-sm font-mono-tabular text-slate-900"
                  />
                  {fieldErrors.mobile && (
                    <p className="mt-1 text-xs text-red-700">{fieldErrors.mobile}</p>
                  )}
                </div>
                <div>
                  <label htmlFor="kgid-prof-desig" className="block text-sm font-medium text-slate-800">
                    {t.registration.designation} <span className="text-red-600">*</span>
                  </label>
                  <input
                    id="kgid-prof-desig"
                    type="text"
                    maxLength={USER_FIELD_LIMITS.designationMax}
                    value={form.designation}
                    onChange={(e) => setForm((p) => ({ ...p, designation: e.target.value }))}
                    className="mt-1 w-full min-h-[42px] rounded-xl border border-slate-300 px-3.5 text-sm text-slate-900"
                  />
                  {fieldErrors.designation && (
                    <p className="mt-1 text-xs text-red-700">{fieldErrors.designation}</p>
                  )}
                </div>
                <div>
                  <label htmlFor="kgid-prof-dept" className="block text-sm font-medium text-slate-800">
                    {t.registration.department} <span className="text-red-600">*</span>
                  </label>
                  <input
                    id="kgid-prof-dept"
                    type="text"
                    maxLength={USER_FIELD_LIMITS.departmentMax}
                    value={form.department}
                    onChange={(e) => setForm((p) => ({ ...p, department: e.target.value }))}
                    className="mt-1 w-full min-h-[42px] rounded-xl border border-slate-300 px-3.5 text-sm text-slate-900"
                  />
                  {fieldErrors.department && (
                    <p className="mt-1 text-xs text-red-700">{fieldErrors.department}</p>
                  )}
                </div>
                <div className="sm:col-span-2">
                  <label htmlFor="kgid-prof-office" className="block text-sm font-medium text-slate-800">
                    {t.registration.schoolOrOffice}
                  </label>
                  <input
                    id="kgid-prof-office"
                    type="text"
                    maxLength={USER_FIELD_LIMITS.schoolOrOfficeMax}
                    value={form.schoolOrOffice}
                    onChange={(e) => setForm((p) => ({ ...p, schoolOrOffice: e.target.value }))}
                    className="mt-1 w-full min-h-[42px] rounded-xl border border-slate-300 px-3.5 text-sm text-slate-900"
                  />
                </div>
              </div>
              <div className="flex items-center gap-3 pt-1">
                <button
                  type="submit"
                  className="min-h-[42px] px-5 rounded-xl bg-[#0F2942] text-white text-sm font-semibold hover:bg-[#163656] inline-flex items-center gap-2"
                >
                  <Save className="w-4 h-4" />
                  <span>{t.profile.saveButton}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setIsEditing(false)}
                  className="min-h-[42px] px-4 rounded-xl border border-slate-300 bg-white text-slate-700 text-sm font-medium hover:bg-slate-50 inline-flex items-center gap-2"
                >
                  <X className="w-4 h-4" />
                  <span>{t.profile.cancelButton}</span>
                </button>
              </div>
            </form>
          )}
        </section>
      </div>
    );
  }

  if (authMode !== 'authenticated' || !profile) {
    return (
      <div className="max-w-xl mx-auto bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 text-center">
        <div className="w-12 h-12 rounded-2xl bg-slate-100 text-[#0F2942] flex items-center justify-center mx-auto">
          <Lock className="w-5 h-5" />
        </div>
        <h2 className="mt-4 text-lg font-bold text-slate-900">{t.profile.guestLockedTitle}</h2>
        <p className="mt-2 text-sm text-slate-600 leading-relaxed">{t.profile.guestLockedDesc}</p>
        <button
          type="button"
          onClick={exitGuestMode}
          className="mt-6 min-h-[46px] px-6 py-2.5 rounded-xl bg-[#0F2942] text-white text-sm font-semibold hover:bg-[#163656] transition-colors"
        >
          {t.profile.guestSignInCta}
        </button>
      </div>
    );
  }

  const isBelagavi = form.district === 'Belagavi';

  const getCategoryDisplay = (cat: EmployeeCategory) => {
    const found = EMPLOYEE_CATEGORIES.find((c) => c.value === cat);
    return found ? (language === 'kn' ? found.labelKn : found.labelEn) : cat;
  };

  const getDistrictDisplay = (dist: string) => {
    const found = KARNATAKA_DISTRICTS.find((d) => d.value === dist);
    return found ? (language === 'kn' ? found.labelKn : found.labelEn) : dist;
  };

  const getTalukDisplay = (tk?: string) => {
    if (!tk) return t.profile.notProvided;
    const found = BELAGAVI_TALUKS.find((b) => b.value === tk);
    return found ? (language === 'kn' ? found.labelKn : found.labelEn) : tk;
  };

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

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatusMessage(null);

    const validation = validateUserProfileInput(form, language);
    if (!validation.valid) {
      setFieldErrors(validation.errors);
      return;
    }

    setSaving(true);
    try {
      await saveProfileUpdates({
        name: form.name,
        mobile: form.mobile,
        kgidNo: form.kgidNo,
        employeeCategory: form.employeeCategory,
        designation: form.designation,
        department: form.department,
        district: form.district,
        taluk: form.taluk,
        schoolOrOffice: form.schoolOrOffice,
      });
      setIsEditing(false);
      setStatusMessage({ type: 'success', text: t.profile.savedSuccess });
    } catch (err) {
      console.error('Profile update failed:', err);
      setStatusMessage({ type: 'error', text: t.profile.saveError });
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    setForm({
      name: profile.name,
      mobile: profile.mobile ?? '',
      employeeCategory: profile.employeeCategory,
      designation: profile.designation,
      department: profile.department,
      district: profile.district,
      taluk: profile.taluk ?? '',
      schoolOrOffice: profile.schoolOrOffice ?? '',
      preferredLanguage: profile.preferredLanguage,
    });
    setFieldErrors({});
    setStatusMessage(null);
    setIsEditing(false);
  };

  return (
    <div className="max-w-3xl space-y-6">
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900">{t.profile.title}</h2>
          <p className="text-xs sm:text-sm text-slate-600 mt-1">{t.profile.subtitle}</p>
        </div>

        {!isEditing && (
          <button
            type="button"
            onClick={() => {
              setStatusMessage(null);
              setIsEditing(true);
            }}
            className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2 rounded-xl bg-[#0F2942] text-white text-sm font-medium hover:bg-[#163656] transition-colors whitespace-nowrap shrink-0"
          >
            <Edit3 className="w-4 h-4" />
            <span>{t.profile.editButton}</span>
          </button>
        )}
      </div>

      {statusMessage && (
        <div
          role={statusMessage.type === 'error' ? 'alert' : 'status'}
          className={`rounded-xl border p-4 flex items-start gap-2.5 text-sm ${
            statusMessage.type === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
              : 'bg-red-50 border-red-200 text-red-900'
          }`}
        >
          {statusMessage.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
          ) : (
            <AlertCircle className="w-4 h-4 text-red-700 shrink-0 mt-0.5" />
          )}
          <span>{statusMessage.text}</span>
        </div>
      )}

      {/* Account & Immutable Role Card */}
      <section className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3.5 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-[#0F2942]" />
            <h3 className="text-sm font-bold text-slate-900">{t.profile.accountInfoTitle}</h3>
          </div>
          <button
            type="button"
            onClick={() => void signOutUser()}
            className="min-h-[38px] px-3.5 py-1.5 rounded-xl border border-red-200 bg-red-50 text-red-800 text-xs font-semibold hover:bg-red-100 transition-colors inline-flex items-center gap-1.5"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>{isKn ? 'ಲಾಗ್ ಔಟ್ / ಹೊಸ ಬಳಕೆದಾರ' : 'Log Out / Switch User'}</span>
          </button>
        </div>

        <dl className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
          <div>
            <dt className="text-xs text-slate-500">{isKn ? 'KGID ಸಂಖ್ಯೆ' : 'KGID Number'}</dt>
            <dd className="mt-1 font-semibold font-mono-tabular text-[#0F2942]">
              {profile.kgidNo || activeKgid || t.profile.notProvided}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-slate-500">{t.registration.email}</dt>
            <dd className="mt-1 font-medium text-slate-900 break-all">{profile.email}</dd>
          </div>
          <div>
            <dt className="text-xs text-slate-500">{t.profile.roleLabel}</dt>
            <dd className="mt-1 font-semibold text-[#0F2942]">
              {profile.role === 'super_admin' ? t.nav.roleSuperAdmin : t.nav.roleEmployee}
            </dd>
            <p className="mt-1 text-[11px] text-slate-500">{t.profile.roleImmutableNote}</p>
          </div>
        </dl>
      </section>

      {/* Service Profile Card (View or Edit) */}
      <section className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6">
        <h3 className="text-sm font-bold text-slate-900 pb-3.5 border-b border-slate-100">
          {t.profile.serviceInfoTitle}
        </h3>

        {!isEditing ? (
          <dl className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-5 text-sm">
            <div>
              <dt className="text-xs text-slate-500">{t.registration.fullName}</dt>
              <dd className="mt-1 font-medium text-slate-900">{profile.name}</dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">{t.registration.mobile}</dt>
              <dd className="mt-1 font-medium text-slate-900 font-mono-tabular">
                {profile.mobile || t.profile.notProvided}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">{t.registration.employeeCategory}</dt>
              <dd className="mt-1 font-medium text-slate-900">
                {getCategoryDisplay(profile.employeeCategory)}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">{t.registration.designation}</dt>
              <dd className="mt-1 font-medium text-slate-900">{profile.designation}</dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">{t.registration.department}</dt>
              <dd className="mt-1 font-medium text-slate-900">{profile.department}</dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">{t.registration.district}</dt>
              <dd className="mt-1 font-medium text-slate-900">
                {getDistrictDisplay(profile.district)}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">{t.registration.taluk}</dt>
              <dd className="mt-1 font-medium text-slate-900">{getTalukDisplay(profile.taluk)}</dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">{t.registration.schoolOrOffice}</dt>
              <dd className="mt-1 font-medium text-slate-900">
                {profile.schoolOrOffice || t.profile.notProvided}
              </dd>
            </div>
          </dl>
        ) : (
          <form onSubmit={handleSave} className="mt-5 space-y-5" noValidate>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label htmlFor="prof-name" className="block text-sm font-medium text-slate-800">
                  {t.registration.fullName} <span className="text-red-600">*</span>
                </label>
                <input
                  id="prof-name"
                  type="text"
                  maxLength={USER_FIELD_LIMITS.nameMax}
                  value={form.name}
                  onChange={(e) => handleFieldChange('name', e.target.value)}
                  className="mt-1.5 w-full min-h-[44px] rounded-xl border border-slate-300 px-3.5 text-sm text-slate-900 focus:border-[#0F2942]"
                />
                {fieldErrors.name && (
                  <p className="mt-1 text-xs text-red-700">{fieldErrors.name}</p>
                )}
              </div>

              <div>
                <label htmlFor="prof-kgid" className="block text-sm font-medium text-slate-800">
                  {isKn ? 'KGID ಸಂಖ್ಯೆ' : 'KGID No'}
                </label>
                <input
                  id="prof-kgid"
                  type="text"
                  maxLength={32}
                  value={form.kgidNo ?? ''}
                  onChange={(e) => handleFieldChange('kgidNo', e.target.value.toUpperCase())}
                  placeholder={isKn ? 'ಉದಾ: 2285108' : 'e.g., 2285108'}
                  className="mt-1.5 w-full min-h-[44px] rounded-xl border border-slate-300 px-3.5 text-sm font-mono-tabular uppercase text-slate-900 focus:border-[#0F2942]"
                />
                {fieldErrors.kgidNo && (
                  <p className="mt-1 text-xs text-red-700">{fieldErrors.kgidNo}</p>
                )}
              </div>

              <div>
                <label htmlFor="prof-mobile" className="block text-sm font-medium text-slate-800">
                  {t.registration.mobile}{' '}
                  <span className="text-xs font-normal text-slate-500">
                    ({t.registration.optionalTag})
                  </span>
                </label>
                <input
                  id="prof-mobile"
                  type="tel"
                  maxLength={USER_FIELD_LIMITS.mobileMax}
                  value={form.mobile}
                  onChange={(e) => handleFieldChange('mobile', e.target.value)}
                  className="mt-1.5 w-full min-h-[44px] rounded-xl border border-slate-300 px-3.5 text-sm font-mono-tabular text-slate-900 focus:border-[#0F2942]"
                />
                {fieldErrors.mobile && (
                  <p className="mt-1 text-xs text-red-700">{fieldErrors.mobile}</p>
                )}
              </div>
            </div>

            <div>
              <label htmlFor="prof-category" className="block text-sm font-medium text-slate-800">
                {t.registration.employeeCategory} <span className="text-red-600">*</span>
              </label>
              <select
                id="prof-category"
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

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="prof-designation"
                  className="block text-sm font-medium text-slate-800"
                >
                  {t.registration.designation} <span className="text-red-600">*</span>
                </label>
                <input
                  id="prof-designation"
                  type="text"
                  maxLength={USER_FIELD_LIMITS.designationMax}
                  value={form.designation}
                  onChange={(e) => handleFieldChange('designation', e.target.value)}
                  className="mt-1.5 w-full min-h-[44px] rounded-xl border border-slate-300 px-3.5 text-sm text-slate-900 focus:border-[#0F2942]"
                />
                {fieldErrors.designation && (
                  <p className="mt-1 text-xs text-red-700">{fieldErrors.designation}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="prof-department"
                  className="block text-sm font-medium text-slate-800"
                >
                  {t.registration.department} <span className="text-red-600">*</span>
                </label>
                <input
                  id="prof-department"
                  type="text"
                  maxLength={USER_FIELD_LIMITS.departmentMax}
                  value={form.department}
                  onChange={(e) => handleFieldChange('department', e.target.value)}
                  className="mt-1.5 w-full min-h-[44px] rounded-xl border border-slate-300 px-3.5 text-sm text-slate-900 focus:border-[#0F2942]"
                />
                {fieldErrors.department && (
                  <p className="mt-1 text-xs text-red-700">{fieldErrors.department}</p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="prof-district" className="block text-sm font-medium text-slate-800">
                  {t.registration.district} <span className="text-red-600">*</span>
                </label>
                <select
                  id="prof-district"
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
              </div>

              <div>
                <label htmlFor="prof-taluk" className="block text-sm font-medium text-slate-800">
                  {t.registration.taluk}{' '}
                  <span className="text-xs font-normal text-slate-500">
                    ({t.registration.optionalTag})
                  </span>
                </label>
                {isBelagavi ? (
                  <select
                    id="prof-taluk"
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
                    id="prof-taluk"
                    type="text"
                    maxLength={USER_FIELD_LIMITS.talukMax}
                    value={form.taluk}
                    onChange={(e) => handleFieldChange('taluk', e.target.value)}
                    placeholder={t.registration.talukOtherPlaceholder}
                    className="mt-1.5 w-full min-h-[44px] rounded-xl border border-slate-300 px-3.5 text-sm text-slate-900 focus:border-[#0F2942]"
                  />
                )}
              </div>
            </div>

            <div>
              <label htmlFor="prof-office" className="block text-sm font-medium text-slate-800">
                {t.registration.schoolOrOffice}{' '}
                <span className="text-xs font-normal text-slate-500">
                  ({t.registration.optionalTag})
                </span>
              </label>
              <input
                id="prof-office"
                type="text"
                maxLength={USER_FIELD_LIMITS.schoolOrOfficeMax}
                value={form.schoolOrOffice}
                onChange={(e) => handleFieldChange('schoolOrOffice', e.target.value)}
                className="mt-1.5 w-full min-h-[44px] rounded-xl border border-slate-300 px-3.5 text-sm text-slate-900 focus:border-[#0F2942]"
              />
              {fieldErrors.schoolOrOffice && (
                <p className="mt-1 text-xs text-red-700">{fieldErrors.schoolOrOffice}</p>
              )}
            </div>

            <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <button
                type="submit"
                disabled={saving}
                className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#0F2942] text-white text-sm font-semibold hover:bg-[#163656] disabled:opacity-60 transition-colors inline-flex items-center justify-center gap-2"
              >
                <Save className="w-4 h-4" />
                <span>{saving ? t.profile.saving : t.profile.saveButton}</span>
              </button>
              <button
                type="button"
                onClick={handleCancel}
                className="min-h-[44px] px-5 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-700 text-sm font-medium hover:bg-slate-50 transition-colors inline-flex items-center justify-center gap-2"
              >
                <X className="w-4 h-4" />
                <span>{t.profile.cancelButton}</span>
              </button>
            </div>
          </form>
        )}
      </section>
    </div>
  );
};
