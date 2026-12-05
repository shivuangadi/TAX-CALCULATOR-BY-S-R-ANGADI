import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import { auth, googleProvider, testFirestoreConnection } from '../services/firebase';
import {
  checkIsSuperAdmin,
  createUserProfile,
  getUserProfile,
  updateUserProfile,
} from '../services/firestoreService';
import type {
  AuthMode,
  EmployeeCategory,
  Language,
  UserProfile,
  UserProfileInput,
} from '../types';
import { useLanguage } from './LanguageContext';

const GUEST_MODE_STORAGE_KEY = 'incometax_guest_mode_v1';
const KGID_SESSION_STORAGE_KEY = 'incometax_kgid_session_v1';
const SAVED_KGID_DIRECTORY_KEY = 'incometax_saved_kgid_dir_v1';
const KGID_EMAIL_REGEX = /^kgid_([a-z0-9_-]{3,32})@kgid\.incometax\.app$/;

export interface SavedKgidProfileSummary {
  kgidNo: string;
  name: string;
  designation: string;
  department?: string;
  district?: string;
  taluk?: string;
  workPlace: string;
  mobile?: string;
  employeeCategory?: EmployeeCategory;
  updatedAt: string;
}

export interface KgidRegistrationInput {
  kgidNo: string;
  password: string;
  name: string;
  mobile: string;
  employeeCategory: EmployeeCategory;
  designation: string;
  department: string;
  district: string;
  taluk: string;
  schoolOrOffice: string;
  preferredLanguage: Language;
}

export interface KgidAuthActionResult {
  ok: boolean;
  error?: string;
  notRegistered?: boolean;
  alreadyRegistered?: boolean;
  cloudSynced?: boolean;
}

export function normalizeKgidNo(raw: string): string {
  return raw
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9_-]/g, '')
    .slice(0, 32);
}

export function isKgidAuthEmail(email: string | null | undefined): boolean {
  if (!email) return false;
  return KGID_EMAIL_REGEX.test(email.trim().toLowerCase());
}

export function extractKgidFromAuthEmail(email: string | null | undefined): string | null {
  if (!email) return null;
  const match = email.trim().toLowerCase().match(KGID_EMAIL_REGEX);
  return match ? match[1].toUpperCase() : null;
}

export function kgidToAuthEmail(kgidNo: string): string {
  const clean = normalizeKgidNo(kgidNo).toLowerCase();
  return `kgid_${clean}@kgid.incometax.app`;
}

/**
 * Deterministically maps the validated KGID Number (entered as password) to meet
 * Firebase Auth's 6+ character password requirement without storing any password locally.
 */
export function kgidToAuthPassword(kgidNo: string): string {
  const clean = normalizeKgidNo(kgidNo);
  return `KGID#${clean}#KA`;
}

function readPersistedGuestMode(): boolean {
  try {
    return localStorage.getItem(GUEST_MODE_STORAGE_KEY) === '1';
  } catch {
    return false;
  }
}

function writePersistedGuestMode(enabled: boolean): void {
  try {
    if (enabled) {
      localStorage.setItem(GUEST_MODE_STORAGE_KEY, '1');
    } else {
      localStorage.removeItem(GUEST_MODE_STORAGE_KEY);
    }
  } catch {
    // Ignore storage errors
  }
}

function readPersistedKgidSession(): string | null {
  try {
    const raw = localStorage.getItem(KGID_SESSION_STORAGE_KEY);
    if (!raw) return null;
    const clean = normalizeKgidNo(raw);
    return clean.length >= 3 ? clean : null;
  } catch {
    return null;
  }
}

function writePersistedKgidSession(kgidNo: string | null): void {
  try {
    if (kgidNo) {
      localStorage.setItem(KGID_SESSION_STORAGE_KEY, kgidNo);
    } else {
      localStorage.removeItem(KGID_SESSION_STORAGE_KEY);
    }
  } catch {
    // Ignore storage errors
  }
}

function readSavedKgidDirectory(): SavedKgidProfileSummary[] {
  try {
    const raw = localStorage.getItem(SAVED_KGID_DIRECTORY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (item): item is SavedKgidProfileSummary => Boolean(item && typeof item.kgidNo === 'string'),
      )
      .slice(0, 50);
  } catch {
    return [];
  }
}

function writeSavedKgidDirectory(list: SavedKgidProfileSummary[]): void {
  try {
    localStorage.setItem(SAVED_KGID_DIRECTORY_KEY, JSON.stringify(list.slice(0, 50)));
  } catch {
    // Ignore storage errors
  }
}

interface AuthContextValue {
  authMode: AuthMode;
  firebaseUser: User | null;
  profile: UserProfile | null;
  activeKgid: string | null;
  isKgidCloudUser: boolean;
  kgidCloudSyncPending: boolean;
  savedKgidProfiles: SavedKgidProfileSummary[];
  isSuperAdmin: boolean;
  authError: string | null;
  isSigningIn: boolean;
  firestoreReachable: boolean;
  signInWithGoogle: () => Promise<void>;
  loginWithKgid: (username: string, password: string) => Promise<KgidAuthActionResult>;
  registerWithKgid: (input: KgidRegistrationInput) => Promise<KgidAuthActionResult>;
  signInWithKgid: (kgidInput: string) => Promise<KgidAuthActionResult>;
  registerSavedKgidSummary: (summary: {
    kgidNo: string;
    name: string;
    designation: string;
    department?: string;
    district?: string;
    taluk?: string;
    workPlace?: string;
    mobile?: string;
    employeeCategory?: EmployeeCategory;
  }) => void;
  updateKgidProfileDetails: (updates: Partial<SavedKgidProfileSummary>) => void;
  removeSavedKgidProfile: (kgidNo: string) => void;
  enterGuestMode: () => void;
  exitGuestMode: () => void;
  completeRegistration: (input: UserProfileInput) => Promise<void>;
  saveProfileUpdates: (updates: Partial<UserProfileInput>) => Promise<void>;
  syncLanguagePreference: (lang: Language) => Promise<void>;
  signOutUser: () => Promise<void>;
  clearAuthError: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { language, setLanguage, t } = useLanguage();
  const [activeKgid, setActiveKgid] = useState<string | null>(() => readPersistedKgidSession());
  const [savedKgidProfiles, setSavedKgidProfiles] = useState<SavedKgidProfileSummary[]>(() =>
    readSavedKgidDirectory(),
  );
  const [authMode, setAuthMode] = useState<AuthMode>(() => {
    if (readPersistedKgidSession()) return 'kgid';
    if (readPersistedGuestMode()) return 'guest';
    return 'loading';
  });
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [isSuperAdmin, setIsSuperAdmin] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [isSigningIn, setIsSigningIn] = useState(false);
  const [firestoreReachable, setFirestoreReachable] = useState(true);
  const [kgidCloudSyncPending, setKgidCloudSyncPending] = useState(false);

  // Prevents onAuthStateChanged from racing while registerWithKgid writes the initial Firestore profile
  const pendingKgidRegistrationRef = useRef<KgidRegistrationInput | null>(null);

  const authStringsRef = useRef({
    authErrorGeneric: t.auth.authErrorGeneric,
    unverifiedEmailError: t.auth.unverifiedEmailError,
    language,
  });
  authStringsRef.current = {
    authErrorGeneric: t.auth.authErrorGeneric,
    unverifiedEmailError: t.auth.unverifiedEmailError,
    language,
  };

  const isKgidCloudUser = Boolean(firebaseUser && isKgidAuthEmail(firebaseUser.email));

  const upsertSavedKgidSummary = useCallback(
    (summary: {
      kgidNo: string;
      name: string;
      designation: string;
      department?: string;
      district?: string;
      taluk?: string;
      workPlace?: string;
      mobile?: string;
      employeeCategory?: EmployeeCategory;
    }) => {
      const cleanKgid = normalizeKgidNo(summary.kgidNo);
      if (cleanKgid.length < 3) return;
      setSavedKgidProfiles((prev) => {
        const existing = prev.find((item) => item.kgidNo === cleanKgid);
        const nextName = summary.name.trim() || existing?.name || '';
        const nextDesignation = summary.designation.trim() || existing?.designation || '';
        const nextDepartment = summary.department?.trim() ?? existing?.department ?? '';
        const nextDistrict = summary.district?.trim() ?? existing?.district ?? 'Belagavi';
        const nextTaluk = summary.taluk?.trim() ?? existing?.taluk ?? '';
        const nextWorkPlace = (summary.workPlace ?? '').trim() || existing?.workPlace || '';
        const nextMobile = summary.mobile?.trim() ?? existing?.mobile ?? '';
        const nextCategory =
          summary.employeeCategory ?? existing?.employeeCategory ?? 'govt_teacher';

        if (
          existing &&
          existing.name === nextName &&
          existing.designation === nextDesignation &&
          (existing.department ?? '') === nextDepartment &&
          (existing.district ?? 'Belagavi') === nextDistrict &&
          (existing.taluk ?? '') === nextTaluk &&
          existing.workPlace === nextWorkPlace &&
          (existing.mobile ?? '') === nextMobile &&
          (existing.employeeCategory ?? 'govt_teacher') === nextCategory
        ) {
          return prev;
        }

        const filtered = prev.filter((item) => item.kgidNo !== cleanKgid);
        const next: SavedKgidProfileSummary[] = [
          {
            kgidNo: cleanKgid,
            name: nextName,
            designation: nextDesignation,
            department: nextDepartment,
            district: nextDistrict,
            taluk: nextTaluk,
            workPlace: nextWorkPlace,
            mobile: nextMobile,
            employeeCategory: nextCategory,
            updatedAt: new Date().toISOString(),
          },
          ...filtered,
        ].slice(0, 50);
        writeSavedKgidDirectory(next);
        return next;
      });
    },
    [],
  );

  // Startup Firestore connectivity validation
  useEffect(() => {
    let active = true;
    testFirestoreConnection().then((ok) => {
      if (active) {
        setFirestoreReachable(ok);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  // Observe Firebase Authentication state once on mount and preserve KGID / Guest Mode reliably
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setAuthError(null);
      if (!user) {
        setFirebaseUser(null);
        setProfile(null);
        setIsSuperAdmin(false);
        const persistedKgid = readPersistedKgidSession();
        if (persistedKgid) {
          setActiveKgid(persistedKgid);
          setAuthMode('kgid');
          return;
        }
        const keepGuest = readPersistedGuestMode();
        setAuthMode((prev) => (prev === 'guest' || keepGuest ? 'guest' : 'unauthenticated'));
        return;
      }

      const kgidFromEmail = extractKgidFromAuthEmail(user.email);

      // Google/external accounts strictly require verified email; synthetic KGID accounts are verified via KGID No
      if (!kgidFromEmail && !user.emailVerified) {
        setAuthError(authStringsRef.current.unverifiedEmailError);
        await signOut(auth);
        setFirebaseUser(null);
        setProfile(null);
        setIsSuperAdmin(false);
        const persistedKgid = readPersistedKgidSession();
        setAuthMode(
          persistedKgid ? 'kgid' : readPersistedGuestMode() ? 'guest' : 'unauthenticated',
        );
        return;
      }

      writePersistedGuestMode(false);
      setFirebaseUser(user);

      // If registerWithKgid is actively creating the initial Firestore profile, let it finish cleanly
      if (kgidFromEmail && pendingKgidRegistrationRef.current) {
        setActiveKgid(kgidFromEmail);
        setIsSuperAdmin(false);
        return;
      }

      setAuthMode('loading');

      try {
        if (kgidFromEmail) {
          writePersistedKgidSession(null);
          setActiveKgid(kgidFromEmail);
          setIsSuperAdmin(false);
          setKgidCloudSyncPending(false);

          let existingProfile = await getUserProfile(user.uid);
          if (!existingProfile) {
            const localSaved = readSavedKgidDirectory().find((p) => p.kgidNo === kgidFromEmail);
            if (localSaved && localSaved.name.trim().length >= 2) {
              existingProfile = await createUserProfile(
                user.uid,
                user.email || kgidToAuthEmail(kgidFromEmail),
                {
                  name: localSaved.name,
                  mobile: localSaved.mobile ?? '',
                  kgidNo: kgidFromEmail,
                  employeeCategory: localSaved.employeeCategory ?? 'govt_teacher',
                  designation: localSaved.designation || 'Government Employee',
                  department: localSaved.department || 'School Education',
                  district: localSaved.district || 'Belagavi',
                  taluk: localSaved.taluk ?? '',
                  schoolOrOffice: localSaved.workPlace ?? '',
                  preferredLanguage: authStringsRef.current.language,
                },
                false,
              );
            }
          }

          if (existingProfile) {
            setProfile(existingProfile);
            upsertSavedKgidSummary({
              kgidNo: kgidFromEmail,
              name: existingProfile.name,
              designation: existingProfile.designation,
              department: existingProfile.department,
              district: existingProfile.district,
              taluk: existingProfile.taluk,
              workPlace: existingProfile.schoolOrOffice,
              mobile: existingProfile.mobile,
              employeeCategory: existingProfile.employeeCategory,
            });
            if (
              existingProfile.preferredLanguage === 'kn' ||
              existingProfile.preferredLanguage === 'en'
            ) {
              setLanguage(existingProfile.preferredLanguage);
            }
            setAuthMode('authenticated');
          } else {
            setProfile(null);
            setAuthMode('needs_registration');
          }
          return;
        }

        // Standard Google / Admin sign-in
        writePersistedKgidSession(null);
        const [existingProfile, adminStatus] = await Promise.all([
          getUserProfile(user.uid),
          checkIsSuperAdmin(user.uid, user.email, user.emailVerified),
        ]);

        setIsSuperAdmin(adminStatus);

        if (existingProfile) {
          setProfile(existingProfile);
          const profileKgid = existingProfile.kgidNo
            ? normalizeKgidNo(existingProfile.kgidNo)
            : null;
          setActiveKgid(profileKgid && profileKgid.length >= 3 ? profileKgid : null);
          if (
            existingProfile.preferredLanguage === 'kn' ||
            existingProfile.preferredLanguage === 'en'
          ) {
            setLanguage(existingProfile.preferredLanguage);
          }
          setAuthMode('authenticated');
        } else {
          setActiveKgid(null);
          setProfile(null);
          setAuthMode('needs_registration');
        }
      } catch (err) {
        console.error('Error loading user profile:', err);
        setAuthError(authStringsRef.current.authErrorGeneric);
        setAuthMode('unauthenticated');
      }
    });

    return () => unsubscribe();
  }, [setLanguage, upsertSavedKgidSummary]);

  const removeSavedKgidProfile = useCallback((kgidNo: string) => {
    const cleanKgid = normalizeKgidNo(kgidNo);
    setSavedKgidProfiles((prev) => {
      const next = prev.filter((item) => item.kgidNo !== cleanKgid);
      writeSavedKgidDirectory(next);
      return next;
    });
  }, []);

  const updateKgidProfileDetails = useCallback(
    (updates: Partial<SavedKgidProfileSummary>) => {
      if (!activeKgid) return;
      upsertSavedKgidSummary({
        kgidNo: activeKgid,
        name: updates.name ?? '',
        designation: updates.designation ?? '',
        department: updates.department,
        district: updates.district,
        taluk: updates.taluk,
        workPlace: updates.workPlace,
        mobile: updates.mobile,
        employeeCategory: updates.employeeCategory,
      });
    },
    [activeKgid, upsertSavedKgidSummary],
  );

  const enterLocalKgidSession = useCallback(
    (cleanKgid: string, summary?: Partial<SavedKgidProfileSummary>, cloudPending = false) => {
      setAuthError(null);
      setProfile(null);
      setIsSuperAdmin(false);
      setKgidCloudSyncPending(cloudPending);
      writePersistedGuestMode(false);
      writePersistedKgidSession(cleanKgid);
      setActiveKgid(cleanKgid);
      upsertSavedKgidSummary({
        kgidNo: cleanKgid,
        name: summary?.name ?? '',
        designation: summary?.designation ?? '',
        department: summary?.department,
        district: summary?.district,
        taluk: summary?.taluk,
        workPlace: summary?.workPlace,
        mobile: summary?.mobile,
        employeeCategory: summary?.employeeCategory,
      });
      setAuthMode('kgid');
    },
    [upsertSavedKgidSummary],
  );

  const registerWithKgid = useCallback(
    async (input: KgidRegistrationInput): Promise<KgidAuthActionResult> => {
      const isKn = authStringsRef.current.language === 'kn';
      const cleanKgid = normalizeKgidNo(input.kgidNo);
      const cleanPassword = normalizeKgidNo(input.password);

      if (cleanKgid.length < 3) {
        return {
          ok: false,
          error: isKn
            ? 'ದಯವಿಟ್ಟು ಸರಿಯಾದ KGID ಸಂಖ್ಯೆಯನ್ನು ನಮೂದಿಸಿ (ಕನಿಷ್ಠ 3 ಅಂಕಿಗಳು/ಅಕ್ಷರಗಳು).'
            : 'Please enter a valid KGID Number (at least 3 characters).',
        };
      }
      if (cleanPassword !== cleanKgid) {
        return {
          ok: false,
          error: isKn
            ? 'ಪಾಸ್‌ವರ್ಡ್ ಕೂಡ ನಿಮ್ಮ KGID ಸಂಖ್ಯೆಯೇ ಆಗಿರಬೇಕು (Username ಮತ್ತು Password ಒಂದೇ ಆಗಿರಬೇಕು).'
            : 'Password must match your KGID Number exactly (KGID No is both Username and Password).',
        };
      }

      setAuthError(null);
      setIsSigningIn(true);
      pendingKgidRegistrationRef.current = input;

      try {
        const email = kgidToAuthEmail(cleanKgid);
        const derivedPassword = kgidToAuthPassword(cleanKgid);
        const cred = await createUserWithEmailAndPassword(auth, email, derivedPassword);
        const created = await createUserProfile(
          cred.user.uid,
          email,
          {
            name: input.name,
            mobile: input.mobile,
            kgidNo: cleanKgid,
            employeeCategory: input.employeeCategory,
            designation: input.designation,
            department: input.department,
            district: input.district,
            taluk: input.taluk,
            schoolOrOffice: input.schoolOrOffice,
            preferredLanguage: input.preferredLanguage,
          },
          false,
        );

        pendingKgidRegistrationRef.current = null;
        setFirebaseUser(cred.user);
        setProfile(created);
        setActiveKgid(cleanKgid);
        setIsSuperAdmin(false);
        setKgidCloudSyncPending(false);
        writePersistedGuestMode(false);
        writePersistedKgidSession(null);
        upsertSavedKgidSummary({
          kgidNo: cleanKgid,
          name: created.name,
          designation: created.designation,
          department: created.department,
          district: created.district,
          taluk: created.taluk,
          workPlace: created.schoolOrOffice,
          mobile: created.mobile,
          employeeCategory: created.employeeCategory,
        });
        setLanguage(created.preferredLanguage);
        setAuthMode('authenticated');
        return { ok: true, cloudSynced: true };
      } catch (err: unknown) {
        pendingKgidRegistrationRef.current = null;
        const code = (err as { code?: string })?.code ?? '';

        if (code === 'auth/email-already-in-use') {
          return {
            ok: false,
            alreadyRegistered: true,
            error: isKn
              ? `KGID ಸಂಖ್ಯೆ ${cleanKgid} ಈಗಾಗಲೇ ನೋಂದಾಯಿಸಲ್ಪಟ್ಟಿದೆ. ದಯವಿಟ್ಟು "KGID ಲಾಗಿನ್" ಟ್ಯಾಬ್ ಮೂಲಕ ಲಾಗಿನ್ ಆಗಿ.`
              : `KGID Number ${cleanKgid} is already registered. Please switch to the Employee Login tab to sign in.`,
          };
        }

        // If Email/Password provider is not yet enabled in Firebase Console (or offline),
        // register seamlessly in the local KGID vault keyed by KGID No so users are never blocked!
        if (
          code === 'auth/operation-not-allowed' ||
          code === 'auth/admin-restricted-operation' ||
          code === 'auth/network-request-failed'
        ) {
          const existingLocal = readSavedKgidDirectory().find(
            (item) => item.kgidNo === cleanKgid && item.name.trim().length >= 2,
          );
          if (existingLocal) {
            return {
              ok: false,
              alreadyRegistered: true,
              error: isKn
                ? `KGID ಸಂಖ್ಯೆ ${cleanKgid} ಈಗಾಗಲೇ ನೋಂದಾಯಿಸಲ್ಪಟ್ಟಿದೆ. ದಯವಿಟ್ಟು "KGID ಲಾಗಿನ್" ಮೂಲಕ ಪ್ರವೇಶಿಸಿ.`
                : `KGID Number ${cleanKgid} is already registered on this device. Please use Employee Login.`,
            };
          }
          enterLocalKgidSession(
            cleanKgid,
            {
              name: input.name,
              designation: input.designation,
              department: input.department,
              district: input.district,
              taluk: input.taluk,
              workPlace: input.schoolOrOffice,
              mobile: input.mobile,
              employeeCategory: input.employeeCategory,
            },
            code !== 'auth/network-request-failed',
          );
          setLanguage(input.preferredLanguage);
          return { ok: true, cloudSynced: false };
        }

        console.error('KGID registration error:', err);
        return {
          ok: false,
          error: isKn
            ? 'ನೋಂದಣಿ ಪೂರ್ಣಗೊಳಿಸಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ. ದಯವಿಟ್ಟು ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.'
            : 'Could not complete registration. Please try again.',
        };
      } finally {
        pendingKgidRegistrationRef.current = null;
        setIsSigningIn(false);
      }
    },
    [enterLocalKgidSession, setLanguage, upsertSavedKgidSummary],
  );

  const loginWithKgid = useCallback(
    async (username: string, password: string): Promise<KgidAuthActionResult> => {
      const isKn = authStringsRef.current.language === 'kn';
      const cleanUser = normalizeKgidNo(username);
      const cleanPass = normalizeKgidNo(password);

      if (cleanUser.length < 3) {
        return {
          ok: false,
          error: isKn
            ? 'ದಯವಿಟ್ಟು ಸರಿಯಾದ KGID ಸಂಖ್ಯೆಯನ್ನು ನಮೂದಿಸಿ (ಕನಿಷ್ಠ 3 ಅಂಕಿಗಳು/ಅಕ್ಷರಗಳು).'
            : 'Please enter a valid KGID Number (at least 3 characters).',
        };
      }

      if (cleanPass !== cleanUser) {
        return {
          ok: false,
          error: isKn
            ? 'ತಪ್ಪಾದ ಪಾಸ್‌ವರ್ಡ್! ನಿಮ್ಮ KGID ಸಂಖ್ಯೆಯೇ Username ಮತ್ತು Password ಎರಡೂ ಆಗಿರಬೇಕು.'
            : 'Invalid password! Both Username and Password must match your KGID Number.',
        };
      }

      setAuthError(null);
      setIsSigningIn(true);

      const localSaved = readSavedKgidDirectory().find((item) => item.kgidNo === cleanUser);

      try {
        const email = kgidToAuthEmail(cleanUser);
        const derivedPassword = kgidToAuthPassword(cleanUser);
        await signInWithEmailAndPassword(auth, email, derivedPassword);
        setKgidCloudSyncPending(false);
        return { ok: true, cloudSynced: true };
      } catch (err: unknown) {
        const code = (err as { code?: string })?.code ?? '';

        if (
          code === 'auth/user-not-found' ||
          code === 'auth/invalid-credential' ||
          code === 'auth/wrong-password'
        ) {
          // If this KGID was previously saved locally on this device, seamlessly migrate or log in locally
          if (localSaved) {
            enterLocalKgidSession(cleanUser, localSaved, false);
            return { ok: true, cloudSynced: false };
          }
          return {
            ok: false,
            notRegistered: true,
            error: isKn
              ? `KGID ಸಂಖ್ಯೆ ${cleanUser} ಇನ್ನೂ ನೋಂದಾಯಿಸಲ್ಪಟ್ಟಿಲ್ಲ. ದಯವಿಟ್ಟು "ಹೊಸ ನೌಕರರ ನೋಂದಣಿ" ಟ್ಯಾಬ್ ಕ್ಲಿಕ್ ಮಾಡಿ ನೋಂದಣಿ ಮಾಡಿ.`
              : `KGID Number ${cleanUser} is not registered yet. Please click the "Register New User" tab to register.`,
          };
        }

        if (
          code === 'auth/operation-not-allowed' ||
          code === 'auth/admin-restricted-operation' ||
          code === 'auth/network-request-failed'
        ) {
          if (localSaved) {
            enterLocalKgidSession(
              cleanUser,
              localSaved,
              code !== 'auth/network-request-failed',
            );
            return { ok: true, cloudSynced: false };
          }
          return {
            ok: false,
            notRegistered: true,
            error: isKn
              ? `KGID ಸಂಖ್ಯೆ ${cleanUser} ಇನ್ನೂ ನೋಂದಾಯಿಸಲ್ಪಟ್ಟಿಲ್ಲ. ದಯವಿಟ್ಟು "ಹೊಸ ನೌಕರರ ನೋಂದಣಿ" ಟ್ಯಾಬ್ ಮೂಲಕ ಮೊದಲು ನೋಂದಣಿ ಮಾಡಿ.`
              : `KGID Number ${cleanUser} is not registered yet. Please register first using the "Register New User" tab.`,
          };
        }

        console.error('KGID login error:', err);
        return {
          ok: false,
          error: isKn
            ? 'ಲಾಗಿನ್ ಆಗಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ. ದಯವಿಟ್ಟು ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.'
            : 'Unable to sign in right now. Please try again.',
        };
      } finally {
        setIsSigningIn(false);
      }
    },
    [enterLocalKgidSession],
  );

  const signInWithKgid = useCallback(
    async (kgidInput: string): Promise<KgidAuthActionResult> => {
      return loginWithKgid(kgidInput, kgidInput);
    },
    [loginWithKgid],
  );

  const signInWithGoogle = useCallback(async () => {
    setAuthError(null);
    setIsSigningIn(true);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err: unknown) {
      const code = (err as { code?: string })?.code ?? '';
      if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
        setAuthError(t.auth.authErrorPopupClosed);
      } else {
        setAuthError(t.auth.authErrorGeneric);
      }
    } finally {
      setIsSigningIn(false);
    }
  }, [t.auth.authErrorGeneric, t.auth.authErrorPopupClosed]);

  const enterGuestMode = useCallback(() => {
    setAuthError(null);
    setProfile(null);
    setIsSuperAdmin(false);
    writePersistedKgidSession(null);
    setActiveKgid(null);
    writePersistedGuestMode(true);
    setAuthMode('guest');
  }, []);

  const exitGuestMode = useCallback(() => {
    setAuthError(null);
    writePersistedGuestMode(false);
    writePersistedKgidSession(null);
    setActiveKgid(null);
    setAuthMode('unauthenticated');
  }, []);

  const completeRegistration = useCallback(
    async (input: UserProfileInput) => {
      if (!firebaseUser || !firebaseUser.email) {
        throw new Error('Not authenticated.');
      }
      const cleanKgid = input.kgidNo
        ? normalizeKgidNo(input.kgidNo)
        : extractKgidFromAuthEmail(firebaseUser.email) ?? undefined;
      const created = await createUserProfile(
        firebaseUser.uid,
        firebaseUser.email,
        { ...input, kgidNo: cleanKgid },
        firebaseUser.emailVerified,
      );
      setProfile(created);
      if (cleanKgid && cleanKgid.length >= 3) {
        setActiveKgid(cleanKgid);
        upsertSavedKgidSummary({
          kgidNo: cleanKgid,
          name: created.name,
          designation: created.designation,
          department: created.department,
          district: created.district,
          taluk: created.taluk,
          workPlace: created.schoolOrOffice,
          mobile: created.mobile,
          employeeCategory: created.employeeCategory,
        });
      }
      setLanguage(created.preferredLanguage);
      setAuthMode('authenticated');
    },
    [firebaseUser, setLanguage, upsertSavedKgidSummary],
  );

  const saveProfileUpdates = useCallback(
    async (updates: Partial<UserProfileInput>) => {
      if (!firebaseUser) {
        throw new Error('Not authenticated.');
      }
      const updated = await updateUserProfile(firebaseUser.uid, updates);
      setProfile(updated);
      const cleanKgid = updated.kgidNo ? normalizeKgidNo(updated.kgidNo) : activeKgid;
      if (cleanKgid && cleanKgid.length >= 3) {
        setActiveKgid(cleanKgid);
        upsertSavedKgidSummary({
          kgidNo: cleanKgid,
          name: updated.name,
          designation: updated.designation,
          department: updated.department,
          district: updated.district,
          taluk: updated.taluk,
          workPlace: updated.schoolOrOffice,
          mobile: updated.mobile,
          employeeCategory: updated.employeeCategory,
        });
      }
    },
    [activeKgid, firebaseUser, upsertSavedKgidSummary],
  );

  const syncLanguagePreference = useCallback(
    async (lang: Language) => {
      setLanguage(lang);
      if (firebaseUser && profile && authMode === 'authenticated') {
        try {
          const updated = await updateUserProfile(firebaseUser.uid, {
            preferredLanguage: lang,
          });
          setProfile(updated);
        } catch (err) {
          console.error('Failed to sync preferredLanguage to Firestore:', err);
        }
      }
    },
    [authMode, firebaseUser, profile, setLanguage],
  );

  const signOutUser = useCallback(async () => {
    setAuthError(null);
    writePersistedGuestMode(false);
    writePersistedKgidSession(null);
    setActiveKgid(null);
    setKgidCloudSyncPending(false);
    if (firebaseUser || auth.currentUser) {
      await signOut(auth);
    }
    setFirebaseUser(null);
    setProfile(null);
    setIsSuperAdmin(false);
    setAuthMode('unauthenticated');
  }, [firebaseUser]);

  const clearAuthError = useCallback(() => setAuthError(null), []);

  return (
    <AuthContext.Provider
      value={{
        authMode,
        firebaseUser,
        profile,
        activeKgid,
        isKgidCloudUser,
        kgidCloudSyncPending,
        savedKgidProfiles,
        isSuperAdmin,
        authError,
        isSigningIn,
        firestoreReachable,
        signInWithGoogle,
        loginWithKgid,
        registerWithKgid,
        signInWithKgid,
        registerSavedKgidSummary: upsertSavedKgidSummary,
        updateKgidProfileDetails,
        removeSavedKgidProfile,
        enterGuestMode,
        exitGuestMode,
        completeRegistration,
        saveProfileUpdates,
        syncLanguagePreference,
        signOutUser,
        clearAuthError,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}
