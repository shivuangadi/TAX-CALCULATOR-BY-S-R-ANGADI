import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  type Timestamp,
  type Unsubscribe,
} from 'firebase/firestore';
import { BOOTSTRAPPED_ADMIN_EMAIL, USER_FIELD_LIMITS } from '../config/constants';
import {
  OperationType,
  type AppNotification,
  type GovernmentOrder,
  type Language,
  type UserProfile,
  type UserProfileInput,
} from '../types';
import type { DaAnnouncementMonthKey } from '../calculations/salaryEngine';
import { db, handleFirestoreError } from './firebase';

function sanitizeString(value: string, maxLen: number): string {
  return value.trim().slice(0, maxLen);
}

export interface ProfileValidationResult {
  valid: boolean;
  errors: Record<string, string>;
}

/**
 * Validates outgoing user profile fields synchronously against firebase-blueprint.json & firestore.rules.
 */
export function validateUserProfileInput(
  input: UserProfileInput,
  language: Language,
): ProfileValidationResult {
  const errors: Record<string, string> = {};
  const isKn = language === 'kn';

  const name = input.name.trim();
  if (name.length < USER_FIELD_LIMITS.nameMin || name.length > USER_FIELD_LIMITS.nameMax) {
    errors.name = isKn
      ? 'ದಯವಿಟ್ಟು ಸರಿಯಾದ ಪೂರ್ಣ ಹೆಸರನ್ನು ನಮೂದಿಸಿ (ಕನಿಷ್ಠ 2 ಅಕ್ಷರಗಳು).'
      : 'Please enter a valid full name (2–120 characters).';
  }

  const mobile = input.mobile.trim();
  if (
    mobile.length > USER_FIELD_LIMITS.mobileMax ||
    !USER_FIELD_LIMITS.mobilePattern.test(mobile)
  ) {
    errors.mobile = isKn
      ? 'ಸರಿಯಾದ 10 ಅಂಕಿಗಳ ಮೊಬೈಲ್ ಸಂಖ್ಯೆಯನ್ನು ನಮೂದಿಸಿ ಅಥವಾ ಖಾಲಿ ಬಿಡಿ.'
      : 'Enter a valid 10–15 digit mobile number or leave it blank.';
  }

  const rawKgid = (input.kgidNo ?? '').trim();
  if (rawKgid.length > 0 && !/^[a-zA-Z0-9_-]{2,32}$/.test(rawKgid)) {
    errors.kgidNo = isKn
      ? 'KGID ಸಂಖ್ಯೆಯಲ್ಲಿ ಅಕ್ಷರಗಳು, ಅಂಕಿಗಳು, - ಅಥವಾ _ ಮಾತ್ರ ಇರಬೇಕು (2–32).'
      : 'KGID Number must be 2–32 characters (letters, numbers, - or _ only).';
  }

  const designation = input.designation.trim();
  if (
    designation.length < USER_FIELD_LIMITS.designationMin ||
    designation.length > USER_FIELD_LIMITS.designationMax
  ) {
    errors.designation = isKn
      ? 'ದಯವಿಟ್ಟು ನಿಮ್ಮ ಹುದ್ದೆಯನ್ನು ನಮೂದಿಸಿ.'
      : 'Please enter your official designation.';
  }

  const department = input.department.trim();
  if (
    department.length < USER_FIELD_LIMITS.departmentMin ||
    department.length > USER_FIELD_LIMITS.departmentMax
  ) {
    errors.department = isKn
      ? 'ದಯವಿಟ್ಟು ನಿಮ್ಮ ಇಲಾಖೆಯ ಹೆಸರನ್ನು ನಮೂದಿಸಿ.'
      : 'Please enter your department name.';
  }

  const district = input.district.trim();
  if (
    district.length < USER_FIELD_LIMITS.districtMin ||
    district.length > USER_FIELD_LIMITS.districtMax
  ) {
    errors.district = isKn
      ? 'ದಯವಿಟ್ಟು ಜಿಲ್ಲೆಯನ್ನು ಆಯ್ಕೆ ಮಾಡಿ.'
      : 'Please select your district.';
  }

  if (input.taluk.trim().length > USER_FIELD_LIMITS.talukMax) {
    errors.taluk = isKn ? 'ತಾಲೂಕು ಹೆಸರು ತುಂಬಾ ಉದ್ದವಾಗಿದೆ.' : 'Taluk name is too long.';
  }

  if (input.schoolOrOffice.trim().length > USER_FIELD_LIMITS.schoolOrOfficeMax) {
    errors.schoolOrOffice = isKn
      ? 'ಶಾಲೆ/ಕಛೇರಿ ಹೆಸರು 160 ಅಕ್ಷರಗಳೊಳಗಿರಬೇಕು.'
      : 'School or office name must be 160 characters or fewer.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

/**
 * Fetches an authenticated user's registered profile document from Firestore.
 */
export async function getUserProfile(uid: string): Promise<UserProfile | null> {
  const path = `users/${uid}`;
  try {
    const snap = await getDoc(doc(db, 'users', uid));
    if (!snap.exists()) {
      return null;
    }
    return snap.data() as UserProfile;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

/**
 * Checks whether the signed-in user has a Super Admin entry in /admins/{uid} or matches bootstrapped owner email.
 */
export async function checkIsSuperAdmin(uid: string, email: string | null, emailVerified: boolean): Promise<boolean> {
  if (!emailVerified) return false;
  if (email && email.toLowerCase() === BOOTSTRAPPED_ADMIN_EMAIL.toLowerCase()) {
    return true;
  }
  const path = `admins/${uid}`;
  try {
    const snap = await getDoc(doc(db, 'admins', uid));
    return snap.exists() && snap.data()?.role === 'super_admin';
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

/**
 * Creates a new registered employee profile in Firestore using strict blueprint field bounds.
 */
export async function createUserProfile(
  uid: string,
  email: string,
  input: UserProfileInput,
  emailVerified: boolean,
): Promise<UserProfile> {
  const path = `users/${uid}`;
  const isOwnerAdmin =
    emailVerified && email.toLowerCase() === BOOTSTRAPPED_ADMIN_EMAIL.toLowerCase();

  const cleanKgid = sanitizeString(input.kgidNo ?? '', 32)
    .toUpperCase()
    .replace(/[^A-Z0-9_-]/g, '');

  const payload: Record<string, unknown> = {
    uid,
    name: sanitizeString(input.name, USER_FIELD_LIMITS.nameMax),
    email: sanitizeString(email, USER_FIELD_LIMITS.emailMax),
    mobile: sanitizeString(input.mobile, USER_FIELD_LIMITS.mobileMax),
    employeeCategory: input.employeeCategory,
    designation: sanitizeString(input.designation, USER_FIELD_LIMITS.designationMax),
    department: sanitizeString(input.department, USER_FIELD_LIMITS.departmentMax),
    district: sanitizeString(input.district, USER_FIELD_LIMITS.districtMax),
    taluk: sanitizeString(input.taluk, USER_FIELD_LIMITS.talukMax),
    schoolOrOffice: sanitizeString(input.schoolOrOffice, USER_FIELD_LIMITS.schoolOrOfficeMax),
    preferredLanguage: input.preferredLanguage,
    role: isOwnerAdmin ? ('super_admin' as const) : ('employee' as const),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  if (cleanKgid.length >= 2) {
    payload.kgidNo = cleanKgid;
  }

  try {
    await setDoc(doc(db, 'users', uid), payload);
    const created = await getUserProfile(uid);
    if (!created) {
      throw new Error('Created profile could not be read back.');
    }
    return created;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

/**
 * Updates only permitted employee profile fields (role, uid, email, createdAt remain immutable).
 */
export async function updateUserProfile(
  uid: string,
  input: Partial<UserProfileInput>,
): Promise<UserProfile> {
  const path = `users/${uid}`;
  const updatePayload: Record<string, unknown> = {
    updatedAt: serverTimestamp(),
  };

  if (input.name !== undefined) {
    updatePayload.name = sanitizeString(input.name, USER_FIELD_LIMITS.nameMax);
  }
  if (input.mobile !== undefined) {
    updatePayload.mobile = sanitizeString(input.mobile, USER_FIELD_LIMITS.mobileMax);
  }
  if (input.kgidNo !== undefined) {
    updatePayload.kgidNo = sanitizeString(input.kgidNo, 32)
      .toUpperCase()
      .replace(/[^A-Z0-9_-]/g, '');
  }
  if (input.employeeCategory !== undefined) {
    updatePayload.employeeCategory = input.employeeCategory;
  }
  if (input.designation !== undefined) {
    updatePayload.designation = sanitizeString(input.designation, USER_FIELD_LIMITS.designationMax);
  }
  if (input.department !== undefined) {
    updatePayload.department = sanitizeString(input.department, USER_FIELD_LIMITS.departmentMax);
  }
  if (input.district !== undefined) {
    updatePayload.district = sanitizeString(input.district, USER_FIELD_LIMITS.districtMax);
  }
  if (input.taluk !== undefined) {
    updatePayload.taluk = sanitizeString(input.taluk, USER_FIELD_LIMITS.talukMax);
  }
  if (input.schoolOrOffice !== undefined) {
    updatePayload.schoolOrOffice = sanitizeString(
      input.schoolOrOffice,
      USER_FIELD_LIMITS.schoolOrOfficeMax,
    );
  }
  if (input.preferredLanguage !== undefined) {
    updatePayload.preferredLanguage = input.preferredLanguage;
  }

  try {
    await updateDoc(doc(db, 'users', uid), updatePayload);
    const updated = await getUserProfile(uid);
    if (!updated) {
      throw new Error('Updated profile could not be read back.');
    }
    return updated;
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

/**
 * Live listener for active official notifications.
 * Enforces rule-required `where('isActive', '==', true)` filter.
 */
export function subscribeActiveNotifications(
  onData: (items: AppNotification[]) => void,
  onError?: (err: Error) => void,
): Unsubscribe {
  const path = 'notifications';
  const q = query(collection(db, path), where('isActive', '==', true));
  return onSnapshot(
    q,
    (snapshot) => {
      const list: AppNotification[] = snapshot.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<AppNotification, 'id'>),
      }));
      list.sort((a, b) => {
        const ta = a.createdAt?.toMillis?.() ?? 0;
        const tb = b.createdAt?.toMillis?.() ?? 0;
        return tb - ta;
      });
      onData(list);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        if (onError && wrapped instanceof Error) {
          onError(wrapped);
        }
      }
    },
  );
}

/**
 * Live listener for verified official Government Orders.
 * Enforces rule-required `where('verificationStatus', '==', 'verified')` filter.
 */
export function subscribeVerifiedGovernmentOrders(
  onData: (items: GovernmentOrder[]) => void,
  onError?: (err: Error) => void,
): Unsubscribe {
  const path = 'governmentOrders';
  const q = query(collection(db, path), where('verificationStatus', '==', 'verified'));
  return onSnapshot(
    q,
    (snapshot) => {
      const list: GovernmentOrder[] = snapshot.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<GovernmentOrder, 'id'>),
      }));
      list.sort((a, b) => (b.orderDate || '').localeCompare(a.orderDate || ''));
      onData(list);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        if (onError && wrapped instanceof Error) {
          onError(wrapped);
        }
      }
    },
  );
}

export interface SavedTaxCalculationRecord {
  id: string;
  uid: string;
  financialYear: string;
  regime: 'old' | 'new' | 'comparison';
  grossIncome: number;
  taxableIncome: number;
  totalTax: number;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface SaveTaxCalculationInput {
  financialYear: string;
  regime: 'old' | 'new' | 'comparison';
  grossIncome: number;
  taxableIncome: number;
  totalTax: number;
}

function makeValidDocId(raw: string): string {
  return raw.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 120);
}

/**
 * Saves or updates a UID-scoped tax calculation summary in /taxCalculations/{calcId}.
 * Strictly matches firestore.rules allowlist and timestamp immutability requirements.
 */
export async function saveTaxCalculationSummary(
  uid: string,
  input: SaveTaxCalculationInput,
): Promise<string> {
  const calcId = makeValidDocId(`${uid}_${input.financialYear}_${input.regime}`);
  const path = `taxCalculations/${calcId}`;
  const ref = doc(db, 'taxCalculations', calcId);

  const cleanFy = sanitizeString(input.financialYear, 16);
  const cleanGross = Math.max(0, Math.round(input.grossIncome));
  const cleanTaxable = Math.max(0, Math.round(input.taxableIncome));
  const cleanTotalTax = Math.max(0, Math.round(input.totalTax));

  try {
    const existingSnap = await getDoc(ref);
    if (existingSnap.exists()) {
      await updateDoc(ref, {
        financialYear: cleanFy,
        regime: input.regime,
        grossIncome: cleanGross,
        taxableIncome: cleanTaxable,
        totalTax: cleanTotalTax,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(ref, {
        uid,
        financialYear: cleanFy,
        regime: input.regime,
        grossIncome: cleanGross,
        taxableIncome: cleanTaxable,
        totalTax: cleanTotalTax,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    return calcId;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

/**
 * Live listener for the signed-in employee's saved tax calculation summaries.
 * Always filters by `where('uid', '==', uid)` to satisfy Firestore security rules.
 */
export function subscribeUserTaxCalculations(
  uid: string,
  onData: (items: SavedTaxCalculationRecord[]) => void,
  onError?: (err: Error) => void,
): Unsubscribe {
  const path = 'taxCalculations';
  const q = query(collection(db, path), where('uid', '==', uid));
  return onSnapshot(
    q,
    (snapshot) => {
      const items: SavedTaxCalculationRecord[] = snapshot.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<SavedTaxCalculationRecord, 'id'>),
      }));
      items.sort((a, b) => {
        const ta = a.updatedAt?.toMillis?.() ?? 0;
        const tb = b.updatedAt?.toMillis?.() ?? 0;
        return tb - ta;
      });
      onData(items);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        if (onError && wrapped instanceof Error) {
          onError(wrapped);
        }
      }
    },
  );
}

/**
 * Deletes a UID-scoped saved tax calculation summary.
 */
export async function deleteTaxCalculationSummary(calcId: string): Promise<void> {
  const path = `taxCalculations/${calcId}`;
  try {
    await deleteDoc(doc(db, 'taxCalculations', calcId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export interface GlobalDaScheduleRecord {
  id: string;
  financialYear: string;
  previousDaPercent: number;
  da1AnnouncementMonth: DaAnnouncementMonthKey;
  da1HikePercent: number;
  da1TotalPercent: number;
  da2AnnouncementMonth: DaAnnouncementMonthKey;
  da2HikePercent: number;
  da2TotalPercent: number;
  isPublished: boolean;
  updatedBy: string;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface SaveGlobalDaScheduleInput {
  financialYear: string;
  previousDaPercent: number;
  da1AnnouncementMonth: DaAnnouncementMonthKey;
  da1HikePercent: number;
  da2AnnouncementMonth: DaAnnouncementMonthKey;
  da2HikePercent: number;
}

function clampPct(val: number, max: number): number {
  if (!Number.isFinite(val) || val < 0) return 0;
  return Math.min(max, Math.round(val * 100) / 100);
}

/**
 * Live listener for the permanent published Karnataka DA announcement schedule for a Financial Year.
 * Queries with `where('isPublished', '==', true)` to satisfy Firestore security rules for all users & guests.
 */
export function subscribeGlobalDaSchedule(
  financialYear: string,
  onData: (schedule: GlobalDaScheduleRecord | null) => void,
  onError?: (err: Error) => void,
): Unsubscribe {
  const path = 'daSchedules';
  const cleanFy = sanitizeString(financialYear, 16);
  const q = query(
    collection(db, path),
    where('isPublished', '==', true),
    where('financialYear', '==', cleanFy),
  );
  return onSnapshot(
    q,
    (snapshot) => {
      if (snapshot.empty) {
        onData(null);
        return;
      }
      const first = snapshot.docs[0];
      onData({
        id: first.id,
        ...(first.data() as Omit<GlobalDaScheduleRecord, 'id'>),
      });
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        if (onError && wrapped instanceof Error) {
          onError(wrapped);
        }
      }
    },
  );
}

/**
 * Saves permanent Karnataka bi-annual DA1 & DA2 announcement months and rates globally in Firestore.
 * Restricted by Firestore rules to verified Super Admins.
 */
export async function saveGlobalDaSchedule(
  input: SaveGlobalDaScheduleInput,
  updatedBy: string,
): Promise<GlobalDaScheduleRecord> {
  const cleanFy = sanitizeString(input.financialYear, 16);
  const docId = makeValidDocId(cleanFy);
  const path = `daSchedules/${docId}`;
  const ref = doc(db, 'daSchedules', docId);

  const prevDa = clampPct(input.previousDaPercent, 300);
  const da1Hike = clampPct(input.da1HikePercent, 100);
  const da1Total = clampPct(prevDa + da1Hike, 400);
  const da2Hike = clampPct(input.da2HikePercent, 100);
  const da2Total = clampPct(da1Total + da2Hike, 500);
  const cleanUpdatedBy = sanitizeString(updatedBy || 'super_admin', 160);

  try {
    const existingSnap = await getDoc(ref);
    const commonFields = {
      financialYear: cleanFy,
      previousDaPercent: prevDa,
      da1AnnouncementMonth: input.da1AnnouncementMonth,
      da1HikePercent: da1Hike,
      da1TotalPercent: da1Total,
      da2AnnouncementMonth: input.da2AnnouncementMonth,
      da2HikePercent: da2Hike,
      da2TotalPercent: da2Total,
      isPublished: true,
      updatedBy: cleanUpdatedBy,
    };

    if (existingSnap.exists()) {
      await updateDoc(ref, {
        ...commonFields,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(ref, {
        ...commonFields,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }

    return {
      id: docId,
      ...commonFields,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export interface SavedEmployeeWorkspaceRecord {
  id: string;
  uid: string;
  kgidNo?: string;
  financialYear: string;
  selectedRegime: 'old' | 'new';
  hideZeroColumns: boolean;
  autoRecalcFromBasic: boolean;
  statementHeader: Record<string, unknown>;
  generatorConfig: Record<string, unknown>;
  additionalInputs: Record<string, unknown>;
  form16Details: Record<string, unknown>;
  rows: Array<Record<string, unknown>>;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface SaveEmployeeWorkspaceInput {
  uid: string;
  kgidNo?: string;
  useKgidDocId?: boolean;
  financialYear: string;
  selectedRegime: 'old' | 'new';
  hideZeroColumns: boolean;
  autoRecalcFromBasic: boolean;
  statementHeader: Record<string, unknown>;
  generatorConfig: Record<string, unknown>;
  additionalInputs: Record<string, unknown>;
  form16Details: Record<string, unknown>;
  rows: Array<Record<string, unknown>>;
}

function getWorkspaceDocId(
  uid: string,
  financialYearId: string,
  options?: { kgidNo?: string; useKgidDocId?: boolean },
): string {
  const safeFy = sanitizeString(financialYearId, 24).replace(/[^A-Za-z0-9_-]/g, '');
  if (options?.useKgidDocId && options.kgidNo) {
    const safeKgid = sanitizeString(options.kgidNo, 32)
      .toLowerCase()
      .replace(/[^a-z0-9_-]/g, '');
    if (safeKgid.length >= 3) {
      return `kgid_${safeKgid}_${safeFy}`;
    }
  }
  const safeUid = sanitizeString(uid, 64).replace(/[^A-Za-z0-9_-]/g, '');
  return `${safeUid}_${safeFy}`;
}

/**
 * Fetches the authenticated user's complete saved employee workspace for a given Financial Year.
 * Uses KGID-keyed document ID (`kgid_<kgid>_<fy>`) for KGID employee logins.
 */
export async function getEmployeeWorkspace(
  uid: string,
  financialYearId: string,
  options?: { kgidNo?: string; useKgidDocId?: boolean },
): Promise<SavedEmployeeWorkspaceRecord | null> {
  const docId = getWorkspaceDocId(uid, financialYearId, options);
  const path = `employeeWorkspaces/${docId}`;
  try {
    const snap = await getDoc(doc(db, 'employeeWorkspaces', docId));
    if (!snap.exists()) return null;
    const data = snap.data();
    return {
      id: snap.id,
      uid: String(data.uid ?? uid),
      kgidNo: typeof data.kgidNo === 'string' ? data.kgidNo : undefined,
      financialYear: String(data.financialYear ?? financialYearId),
      selectedRegime: data.selectedRegime === 'old' ? 'old' : 'new',
      hideZeroColumns: Boolean(data.hideZeroColumns),
      autoRecalcFromBasic: Boolean(data.autoRecalcFromBasic),
      statementHeader: (data.statementHeader as Record<string, unknown>) ?? {},
      generatorConfig: (data.generatorConfig as Record<string, unknown>) ?? {},
      additionalInputs: (data.additionalInputs as Record<string, unknown>) ?? {},
      form16Details: (data.form16Details as Record<string, unknown>) ?? {},
      rows: Array.isArray(data.rows) ? (data.rows as Array<Record<string, unknown>>) : [],
      createdAt: data.createdAt as Timestamp | undefined,
      updatedAt: data.updatedAt as Timestamp | undefined,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

/**
 * Saves the authenticated user's complete employee particulars, salary sheet, tax deductions, and Form 16 details to Firestore.
 */
export async function saveEmployeeWorkspace(
  input: SaveEmployeeWorkspaceInput,
): Promise<SavedEmployeeWorkspaceRecord> {
  const cleanUid = sanitizeString(input.uid, 64);
  const cleanFy = sanitizeString(input.financialYear, 16);
  const cleanKgid = sanitizeString(input.kgidNo ?? '', 32)
    .toUpperCase()
    .replace(/[^A-Z0-9_-]/g, '');
  const docId = getWorkspaceDocId(cleanUid, cleanFy, {
    kgidNo: cleanKgid,
    useKgidDocId: input.useKgidDocId,
  });
  const path = `employeeWorkspaces/${docId}`;
  const ref = doc(db, 'employeeWorkspaces', docId);

  try {
    const existingSnap = await getDoc(ref);
    const payload: Record<string, unknown> = {
      uid: cleanUid,
      financialYear: cleanFy,
      selectedRegime: input.selectedRegime === 'old' ? 'old' : 'new',
      hideZeroColumns: Boolean(input.hideZeroColumns),
      autoRecalcFromBasic: Boolean(input.autoRecalcFromBasic),
      statementHeader: input.statementHeader,
      generatorConfig: input.generatorConfig,
      additionalInputs: input.additionalInputs,
      form16Details: input.form16Details,
      rows: input.rows,
    };

    if (cleanKgid.length > 0) {
      payload.kgidNo = cleanKgid;
    }

    if (existingSnap.exists()) {
      await updateDoc(ref, {
        ...payload,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(ref, {
        ...payload,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }

    return {
      id: docId,
      uid: cleanUid,
      kgidNo: cleanKgid || undefined,
      financialYear: cleanFy,
      selectedRegime: input.selectedRegime === 'old' ? 'old' : 'new',
      hideZeroColumns: Boolean(input.hideZeroColumns),
      autoRecalcFromBasic: Boolean(input.autoRecalcFromBasic),
      statementHeader: input.statementHeader,
      generatorConfig: input.generatorConfig,
      additionalInputs: input.additionalInputs,
      form16Details: input.form16Details,
      rows: input.rows,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}
