import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  applyFirstRowFieldToAllMonthlyRows,
  calculateElEncashment,
  calculateSalaryTotals,
  computeDaArrearsDetail,
  computeFaRecoverySummary,
  computeTransferHraSummary,
  DEFAULT_SALARY_GENERATOR_CONFIG,
  FINANCIAL_YEAR_MONTHS,
  generateAnnualSalaryRows,
  getActiveDaPercentForMonthIndex,
  getActiveHraPercentForMonthIndex,
  getMonthLabel,
  lookupSeventhPayIncrement,
  recalculateRowTotals,
  updateSalaryRowCell,
  type DaArrearBreakdown,
  type DaImplementedMonthKey,
  type ElEncashmentBreakdown,
  type FaRecoverySummary,
  type SalaryGeneratorConfig,
  type SalaryRow,
  type SalaryTotals,
  type TransferHraSummary,
} from '../calculations/salaryEngine';
import {
  compareTaxRegimes,
  DEFAULT_TAX_ADDITIONAL_INPUTS,
  type IncomeTaxComputationResult,
  type TaxAdditionalInputs,
  type TaxRegimeComparison,
} from '../calculations/taxEngine';
import { getTaxRule, type TaxRegime } from '../calculations/taxRules';
import {
  getEmployeeWorkspace,
  saveEmployeeWorkspace,
  saveGlobalDaSchedule,
  subscribeGlobalDaSchedule,
  type GlobalDaScheduleRecord,
} from '../services/firestoreService';
import { normalizeKgidNo, useAuth } from './AuthContext';
import { getTalukDdoByName } from '../config/talukDdoDirectory';

export interface StatementHeaderDetails {
  kgidNo: string;
  name: string;
  designation: string;
  workPlace: string;
  mobile: string;
  panCard: string;
  recipientNumber: string;
  place: string;
  declarationDate: string;
}

export interface Form16EmployerDetails {
  selectedTaluk: string;
  certificateNo: string;
  lastUpdatedOn: string;
  employerName: string;
  employerAddress: string;
  employerPincode: string;
  deductorPan: string;
  deductorTan: string;
  periodFrom: string;
  periodTo: string;
  q1Receipt: string;
  q2Receipt: string;
  q3Receipt: string;
  q4Receipt: string;
  ddoOfficerName: string;
  ddoFatherName: string;
  ddoOfficerTitle: string;
  ddoFullDesignation: string;
  ddoPlace: string;
  ddoDate: string;
  entertainmentAllowance: number;
  bankInterest: number;
  otherThanSavingInterest: number;
  sec80CCG: number;
  sec80DD: number;
  sec80U: number;
  sec80DDB: number;
  sec80E: number;
  sec80GGA: number;
  sec80GGC: number;
  sec80TTA: number;
  otherSaving: number;
  reliefUs89: number;
  taxPaidByEmployer192_1A: number;
}

interface WorkspaceDraftSnapshot {
  statementHeader: StatementHeaderDetails;
  form16Details?: Form16EmployerDetails;
  hideZeroColumns?: boolean;
  generatorConfig: SalaryGeneratorConfig;
  rows: SalaryRow[];
  additionalInputs: TaxAdditionalInputs;
  selectedRegime: TaxRegime;
  autoRecalcFromBasic: boolean;
  savedAt?: string;
}

interface EmployeeMasterProfileSnapshot {
  statementHeader: StatementHeaderDetails;
  selectedTaluk?: string;
  employerName: string;
  employerAddress: string;
  employerPincode: string;
  deductorPan: string;
  deductorTan: string;
  ddoOfficerName: string;
  ddoFatherName: string;
  ddoOfficerTitle: string;
  ddoFullDesignation: string;
  ddoPlace: string;
}

interface TalukDaImplementationPref {
  da1ImplementedMonth: DaImplementedMonthKey;
  da2ImplementedMonth: DaImplementedMonthKey;
}

interface TaxWorkspaceContextValue {
  selectedFyId: string;
  statementHeader: StatementHeaderDetails;
  setStatementHeader: React.Dispatch<React.SetStateAction<StatementHeaderDetails>>;
  updateHeaderField: <K extends keyof StatementHeaderDetails>(
    field: K,
    value: StatementHeaderDetails[K],
  ) => void;
  generatorConfig: SalaryGeneratorConfig;
  setGeneratorConfig: React.Dispatch<React.SetStateAction<SalaryGeneratorConfig>>;
  updateGeneratorField: <K extends keyof SalaryGeneratorConfig>(
    field: K,
    value: SalaryGeneratorConfig[K],
  ) => void;
  rows: SalaryRow[];
  salaryTotals: SalaryTotals;
  daArrearsPreview: { daArr1: DaArrearBreakdown; daArr2: DaArrearBreakdown };
  elEncashmentPreview: ElEncashmentBreakdown;
  faRecoverySummary: FaRecoverySummary;
  transferHraSummary: TransferHraSummary;
  globalDaSchedule: GlobalDaScheduleRecord | null;
  savingGlobalDa: boolean;
  savePermanentDaSchedule: () => Promise<GlobalDaScheduleRecord>;
  savingWorkspace: boolean;
  lastSavedAt: string | null;
  saveAllEmployeeData: () => Promise<{ savedToCloud: boolean; savedAt: string }>;
  autoRecalcFromBasic: boolean;
  setAutoRecalcFromBasic: React.Dispatch<React.SetStateAction<boolean>>;
  hideZeroColumns: boolean;
  setHideZeroColumns: React.Dispatch<React.SetStateAction<boolean>>;
  form16Details: Form16EmployerDetails;
  updateForm16Field: <K extends keyof Form16EmployerDetails>(
    field: K,
    value: Form16EmployerDetails[K],
  ) => void;
  applyTalukDdoPreset: (talukName: string) => void;
  applyGeneratorToTable: (overrideConfig?: SalaryGeneratorConfig) => void;
  updateCell: (
    rowIndex: number,
    field: keyof Omit<
      SalaryRow,
      'key' | 'label' | 'isMonthlyRow' | 'grossSalary' | 'totalDed' | 'netPay'
    >,
    value: number,
  ) => void;
  applyFieldToAllMonthlyRows: (
    field: keyof Omit<
      SalaryRow,
      'key' | 'label' | 'isMonthlyRow' | 'grossSalary' | 'totalDed' | 'netPay'
    >,
    value: number,
  ) => void;
  resetTableToZero: () => void;
  additionalInputs: TaxAdditionalInputs;
  updateAdditionalInput: <K extends keyof TaxAdditionalInputs>(field: K, value: number) => void;
  selectedRegime: TaxRegime;
  setSelectedRegime: React.Dispatch<React.SetStateAction<TaxRegime>>;
  taxComparison: TaxRegimeComparison;
  activeTaxResult: IncomeTaxComputationResult;
}

const TaxWorkspaceContext = createContext<TaxWorkspaceContextValue | undefined>(undefined);

function getTodayIsoDate(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function getFyYears(fyId: string): { startYear: number; endYear: number } {
  const rule = getTaxRule(fyId, 'new');
  return { startYear: rule.startYear, endYear: rule.endYear };
}

function buildEmptyHeader(initialKgid = ''): StatementHeaderDetails {
  return {
    kgidNo: initialKgid,
    name: '',
    designation: '',
    workPlace: '',
    mobile: '',
    panCard: '',
    recipientNumber: '',
    place: '',
    declarationDate: getTodayIsoDate(),
  };
}

function buildDefaultForm16Details(startYear: number, endYear: number): Form16EmployerDetails {
  return {
    selectedTaluk: '',
    certificateNo: '',
    lastUpdatedOn: getTodayIsoDate(),
    employerName: '',
    employerAddress: '',
    employerPincode: '',
    deductorPan: '',
    deductorTan: '',
    periodFrom: `01.03.${startYear}`,
    periodTo: `28.02.${endYear}`,
    q1Receipt: '',
    q2Receipt: '',
    q3Receipt: '',
    q4Receipt: '',
    ddoOfficerName: '',
    ddoFatherName: '',
    ddoOfficerTitle: 'B.E.O',
    ddoFullDesignation: '',
    ddoPlace: '',
    ddoDate: getTodayIsoDate(),
    entertainmentAllowance: 0,
    bankInterest: 0,
    otherThanSavingInterest: 0,
    sec80CCG: 0,
    sec80DD: 0,
    sec80U: 0,
    sec80DDB: 0,
    sec80E: 0,
    sec80GGA: 0,
    sec80GGC: 0,
    sec80TTA: 0,
    otherSaving: 0,
    reliefUs89: 0,
    taxPaidByEmployer192_1A: 0,
  };
}

function getWorkspaceScopeKey(
  uid: string | undefined,
  activeKgid: string | null,
  profileKgid?: string,
): string {
  const effectiveKgid = normalizeKgidNo(activeKgid || profileKgid || '');
  if (effectiveKgid.length >= 3) return `kgid_${effectiveKgid}`;
  if (uid) return `uid_${uid}`;
  return 'guest';
}

function getLocalWorkspaceKey(scopeKey: string, fyId: string): string {
  return `getc_tax_workspace_v3_${scopeKey}_${fyId}`;
}

function getLegacySessionKey(uid: string | undefined, fyId: string): string {
  return `getc_tax_workspace_v2_${uid ?? 'guest'}_${fyId}`;
}

function getMasterProfileKey(scopeKey: string): string {
  return `getc_emp_master_v1_${scopeKey}`;
}

function getTalukDaPrefKey(fyId: string): string {
  return `getc_taluk_da_impl_v1_${fyId}`;
}

function loadTalukDaPref(fyId: string): TalukDaImplementationPref | null {
  try {
    const raw = localStorage.getItem(getTalukDaPrefKey(fyId));
    if (!raw) return null;
    return JSON.parse(raw) as TalukDaImplementationPref;
  } catch {
    return null;
  }
}

function saveTalukDaPref(fyId: string, pref: TalukDaImplementationPref): void {
  try {
    localStorage.setItem(getTalukDaPrefKey(fyId), JSON.stringify(pref));
  } catch {
    // Ignore storage errors
  }
}

function loadMasterProfile(scopeKey: string): EmployeeMasterProfileSnapshot | null {
  try {
    const raw = localStorage.getItem(getMasterProfileKey(scopeKey));
    if (!raw) return null;
    return JSON.parse(raw) as EmployeeMasterProfileSnapshot;
  } catch {
    return null;
  }
}

function saveMasterProfile(
  scopeKey: string,
  header: StatementHeaderDetails,
  f16: Form16EmployerDetails,
): void {
  try {
    const snap: EmployeeMasterProfileSnapshot = {
      statementHeader: header,
      selectedTaluk: f16.selectedTaluk,
      employerName: f16.employerName,
      employerAddress: f16.employerAddress,
      employerPincode: f16.employerPincode,
      deductorPan: f16.deductorPan,
      deductorTan: f16.deductorTan,
      ddoOfficerName: f16.ddoOfficerName,
      ddoFatherName: f16.ddoFatherName,
      ddoOfficerTitle: f16.ddoOfficerTitle,
      ddoFullDesignation: f16.ddoFullDesignation,
      ddoPlace: f16.ddoPlace,
    };
    localStorage.setItem(getMasterProfileKey(scopeKey), JSON.stringify(snap));
  } catch {
    // Ignore storage quota errors
  }
}

function normalizeLoadedSnapshot(
  parsed: WorkspaceDraftSnapshot | null,
): WorkspaceDraftSnapshot | null {
  if (!parsed || !Array.isArray(parsed.rows) || parsed.rows.length !== 16) {
    return null;
  }
  return {
    ...parsed,
    generatorConfig: {
      ...DEFAULT_SALARY_GENERATOR_CONFIG,
      ...parsed.generatorConfig,
      elEncashmentDays: parsed.generatorConfig?.elEncashmentDays ?? 15,
    },
    rows: parsed.rows.map((r) =>
      recalculateRowTotals({
        ...r,
        kass: r.kass ?? (r.isMonthlyRow ? 350 : 0),
        localRecovery: r.localRecovery ?? 0,
        othersDed: r.othersDed ?? 0,
        festivalAdvance: r.festivalAdvance ?? 0,
      }),
    ),
  };
}

function loadPersistedWorkspace(
  scopeKey: string,
  legacyUid: string | undefined,
  fyId: string,
): WorkspaceDraftSnapshot | null {
  try {
    const localRaw = localStorage.getItem(getLocalWorkspaceKey(scopeKey, fyId));
    if (localRaw) {
      return normalizeLoadedSnapshot(JSON.parse(localRaw) as WorkspaceDraftSnapshot);
    }
    const legacyRaw = sessionStorage.getItem(getLegacySessionKey(legacyUid, fyId));
    if (legacyRaw) {
      return normalizeLoadedSnapshot(JSON.parse(legacyRaw) as WorkspaceDraftSnapshot);
    }
    return null;
  } catch {
    return null;
  }
}

function persistWorkspaceLocally(
  scopeKey: string,
  fyId: string,
  snapshot: WorkspaceDraftSnapshot,
): void {
  try {
    localStorage.setItem(getLocalWorkspaceKey(scopeKey, fyId), JSON.stringify(snapshot));
  } catch {
    // Ignore storage quota errors
  }
}

interface TaxWorkspaceProviderProps {
  selectedFyId: string;
  children: React.ReactNode;
}

export const TaxWorkspaceProvider: React.FC<TaxWorkspaceProviderProps> = ({
  selectedFyId,
  children,
}) => {
  const {
    firebaseUser,
    profile,
    isSuperAdmin,
    activeKgid,
    isKgidCloudUser,
    savedKgidProfiles,
    registerSavedKgidSummary,
  } = useAuth();

  const scopeUid = firebaseUser?.uid;
  const effectiveKgid = useMemo(
    () => normalizeKgidNo(activeKgid || profile?.kgidNo || ''),
    [activeKgid, profile?.kgidNo],
  );
  const scopeKey = useMemo(
    () => getWorkspaceScopeKey(scopeUid, activeKgid, profile?.kgidNo),
    [scopeUid, activeKgid, profile?.kgidNo],
  );
  const { startYear, endYear } = useMemo(() => getFyYears(selectedFyId), [selectedFyId]);

  const [globalDaSchedule, setGlobalDaSchedule] = useState<GlobalDaScheduleRecord | null>(null);
  const [savingGlobalDa, setSavingGlobalDa] = useState(false);
  const [savingWorkspace, setSavingWorkspace] = useState(false);
  const [lastSavedAt, setLastSavedAt] = useState<string | null>(() => {
    const saved = loadPersistedWorkspace(scopeKey, scopeUid, selectedFyId);
    return saved?.savedAt ?? null;
  });

  const seededDefaultDaRef = useRef<Set<string>>(new Set());

  const [statementHeader, setStatementHeader] = useState<StatementHeaderDetails>(() => {
    const draft = loadPersistedWorkspace(scopeKey, scopeUid, selectedFyId);
    if (draft?.statementHeader) return draft.statementHeader;
    const master = loadMasterProfile(scopeKey);
    if (master?.statementHeader) return master.statementHeader;
    return buildEmptyHeader(activeKgid ?? '');
  });

  const [generatorConfig, setGeneratorConfig] = useState<SalaryGeneratorConfig>(() => {
    const draft = loadPersistedWorkspace(scopeKey, scopeUid, selectedFyId);
    const talukPref = loadTalukDaPref(selectedFyId);
    return {
      ...DEFAULT_SALARY_GENERATOR_CONFIG,
      ...(talukPref ?? {}),
      ...(draft?.generatorConfig ?? {}),
    };
  });

  const [rows, setRows] = useState<SalaryRow[]>(() => {
    const draft = loadPersistedWorkspace(scopeKey, scopeUid, selectedFyId);
    if (draft?.rows) return draft.rows;
    return generateAnnualSalaryRows(DEFAULT_SALARY_GENERATOR_CONFIG, startYear, endYear);
  });

  const [additionalInputs, setAdditionalInputs] = useState<TaxAdditionalInputs>(() => {
    const draft = loadPersistedWorkspace(scopeKey, scopeUid, selectedFyId);
    return draft?.additionalInputs ?? { ...DEFAULT_TAX_ADDITIONAL_INPUTS };
  });

  const [selectedRegime, setSelectedRegime] = useState<TaxRegime>(() => {
    const draft = loadPersistedWorkspace(scopeKey, scopeUid, selectedFyId);
    return draft?.selectedRegime ?? 'new';
  });

  const [autoRecalcFromBasic, setAutoRecalcFromBasic] = useState<boolean>(() => {
    const draft = loadPersistedWorkspace(scopeKey, scopeUid, selectedFyId);
    return draft?.autoRecalcFromBasic ?? true;
  });

  const [hideZeroColumns, setHideZeroColumns] = useState<boolean>(() => {
    const draft = loadPersistedWorkspace(scopeKey, scopeUid, selectedFyId);
    return draft?.hideZeroColumns ?? true;
  });

  const [form16Details, setForm16Details] = useState<Form16EmployerDetails>(() => {
    const draft = loadPersistedWorkspace(scopeKey, scopeUid, selectedFyId);
    const master = loadMasterProfile(scopeKey);
    return {
      ...buildDefaultForm16Details(startYear, endYear),
      ...(master
        ? {
            selectedTaluk: master.selectedTaluk ?? '',
            employerName: master.employerName,
            employerAddress: master.employerAddress,
            employerPincode: master.employerPincode,
            deductorPan: master.deductorPan,
            deductorTan: master.deductorTan,
            ddoOfficerName: master.ddoOfficerName,
            ddoFatherName: master.ddoFatherName,
            ddoOfficerTitle: master.ddoOfficerTitle,
            ddoFullDesignation: master.ddoFullDesignation,
            ddoPlace: master.ddoPlace,
          }
        : {}),
      ...(draft?.form16Details ?? {}),
    };
  });

  // Live subscription to permanent global Karnataka DA announcement schedule for selected FY.
  // If Super Admin opens current FY (FY2026-27) and no global DA schedule exists yet, auto-seed
  // the official defaults (14.25% starting, Jan +1.5% -> 15.75%, Jun +2.25% -> 18%).
  useEffect(() => {
    const unsub = subscribeGlobalDaSchedule(
      selectedFyId,
      (schedule) => {
        setGlobalDaSchedule(schedule);
        if (schedule) {
          setGeneratorConfig((prev) => ({
            ...prev,
            daPercent: schedule.previousDaPercent,
            da1AnnouncementMonth: schedule.da1AnnouncementMonth,
            da1HikePercent: schedule.da1HikePercent,
            da2AnnouncementMonth: schedule.da2AnnouncementMonth,
            da2HikePercent: schedule.da2HikePercent,
          }));
        } else if (
          isSuperAdmin &&
          selectedFyId === 'FY2026-27' &&
          !seededDefaultDaRef.current.has(selectedFyId)
        ) {
          seededDefaultDaRef.current.add(selectedFyId);
          void saveGlobalDaSchedule(
            {
              financialYear: selectedFyId,
              previousDaPercent: DEFAULT_SALARY_GENERATOR_CONFIG.daPercent,
              da1AnnouncementMonth: DEFAULT_SALARY_GENERATOR_CONFIG.da1AnnouncementMonth,
              da1HikePercent: DEFAULT_SALARY_GENERATOR_CONFIG.da1HikePercent,
              da2AnnouncementMonth: DEFAULT_SALARY_GENERATOR_CONFIG.da2AnnouncementMonth,
              da2HikePercent: DEFAULT_SALARY_GENERATOR_CONFIG.da2HikePercent,
            },
            firebaseUser?.email || firebaseUser?.uid || 'super_admin',
          ).catch(() => {
            // Silent fallback: defaults are already active in DEFAULT_SALARY_GENERATOR_CONFIG
          });
        }
      },
      () => {
        setGlobalDaSchedule(null);
      },
    );
    return () => unsub();
  }, [selectedFyId, isSuperAdmin, firebaseUser?.email, firebaseUser?.uid]);

  // Reload persisted workspace when scopeKey (Google UID / KGID / Guest) or Financial Year changes
  useEffect(() => {
    const draft = loadPersistedWorkspace(scopeKey, scopeUid, selectedFyId);
    const talukPref = loadTalukDaPref(selectedFyId);
    const master = loadMasterProfile(scopeKey);

    if (draft) {
      setStatementHeader({
        ...buildEmptyHeader(activeKgid ?? ''),
        ...draft.statementHeader,
        kgidNo: draft.statementHeader.kgidNo || activeKgid || '',
      });
      setGeneratorConfig(draft.generatorConfig);
      setRows(draft.rows);
      setAdditionalInputs(draft.additionalInputs);
      setSelectedRegime(draft.selectedRegime);
      setAutoRecalcFromBasic(draft.autoRecalcFromBasic);
      setHideZeroColumns(draft.hideZeroColumns ?? true);
      setForm16Details({
        ...buildDefaultForm16Details(startYear, endYear),
        ...(draft.form16Details ?? {}),
      });
      setLastSavedAt(draft.savedAt ?? null);
    } else {
      setStatementHeader(
        master?.statementHeader
          ? {
              ...master.statementHeader,
              kgidNo: master.statementHeader.kgidNo || activeKgid || '',
            }
          : buildEmptyHeader(activeKgid ?? ''),
      );
      const nextCfg: SalaryGeneratorConfig = {
        ...DEFAULT_SALARY_GENERATOR_CONFIG,
        ...(talukPref ?? {}),
      };
      setGeneratorConfig(nextCfg);
      setRows(generateAnnualSalaryRows(nextCfg, startYear, endYear));
      setAdditionalInputs({ ...DEFAULT_TAX_ADDITIONAL_INPUTS });
      setSelectedRegime('new');
      setAutoRecalcFromBasic(true);
      setHideZeroColumns(true);
      setForm16Details({
        ...buildDefaultForm16Details(startYear, endYear),
        ...(master
          ? {
              selectedTaluk: master.selectedTaluk ?? '',
              employerName: master.employerName,
              employerAddress: master.employerAddress,
              employerPincode: master.employerPincode,
              deductorPan: master.deductorPan,
              deductorTan: master.deductorTan,
              ddoOfficerName: master.ddoOfficerName,
              ddoFatherName: master.ddoFatherName,
              ddoOfficerTitle: master.ddoOfficerTitle,
              ddoFullDesignation: master.ddoFullDesignation,
              ddoPlace: master.ddoPlace,
            }
          : {}),
      });
      setLastSavedAt(null);
    }
  }, [selectedFyId, startYear, endYear, scopeKey, scopeUid, activeKgid]);

  // Cloud hydration when signed in with Firebase Auth (KGID-keyed doc for KGID accounts, UID-keyed for Google/Admin)
  useEffect(() => {
    if (!scopeUid) return;
    let cancelled = false;
    void getEmployeeWorkspace(scopeUid, selectedFyId, {
      kgidNo: effectiveKgid || undefined,
      useKgidDocId: isKgidCloudUser,
    })
      .then((cloud) => {
        if (cancelled || !cloud) return;
        const normalized = normalizeLoadedSnapshot({
          statementHeader: {
            ...buildEmptyHeader(effectiveKgid || ''),
            ...(cloud.statementHeader as Partial<StatementHeaderDetails>),
          },
          form16Details: {
            ...buildDefaultForm16Details(startYear, endYear),
            ...(cloud.form16Details as Partial<Form16EmployerDetails>),
          },
          hideZeroColumns: cloud.hideZeroColumns,
          generatorConfig: {
            ...DEFAULT_SALARY_GENERATOR_CONFIG,
            ...(cloud.generatorConfig as Partial<SalaryGeneratorConfig>),
          },
          rows: cloud.rows as unknown as SalaryRow[],
          additionalInputs: {
            ...DEFAULT_TAX_ADDITIONAL_INPUTS,
            ...(cloud.additionalInputs as Partial<TaxAdditionalInputs>),
          },
          selectedRegime: cloud.selectedRegime,
          autoRecalcFromBasic: cloud.autoRecalcFromBasic,
        });
        if (!normalized) return;
        setStatementHeader(normalized.statementHeader);
        setGeneratorConfig(normalized.generatorConfig);
        setRows(normalized.rows);
        setAdditionalInputs(normalized.additionalInputs);
        setSelectedRegime(normalized.selectedRegime);
        setAutoRecalcFromBasic(normalized.autoRecalcFromBasic);
        setHideZeroColumns(normalized.hideZeroColumns ?? true);
        if (normalized.form16Details) {
          setForm16Details(normalized.form16Details);
        }
        const savedIso = cloud.updatedAt?.toDate?.().toISOString?.() ?? new Date().toISOString();
        setLastSavedAt(savedIso);
        persistWorkspaceLocally(scopeKey, selectedFyId, { ...normalized, savedAt: savedIso });
      })
      .catch(() => {
        // Offline or not yet saved in cloud — keep local workspace silently
      });
    return () => {
      cancelled = true;
    };
  }, [scopeUid, selectedFyId, startYear, endYear, scopeKey, effectiveKgid, isKgidCloudUser]);

  // Pre-fill empty employee particulars from registered Firestore profile or saved KGID registration record
  useEffect(() => {
    const kgidRecord = effectiveKgid
      ? savedKgidProfiles.find((item) => item.kgidNo === effectiveKgid)
      : undefined;
    setStatementHeader((prev) => {
      const nextKgid = prev.kgidNo || effectiveKgid || '';
      const nextName = prev.name || profile?.name || kgidRecord?.name || '';
      const nextDesignation = prev.designation || profile?.designation || kgidRecord?.designation || '';
      const nextWorkPlace = prev.workPlace || profile?.schoolOrOffice || kgidRecord?.workPlace || '';
      const nextMobile = prev.mobile || profile?.mobile || kgidRecord?.mobile || '';
      const nextPlace =
        prev.place ||
        profile?.taluk ||
        profile?.district ||
        kgidRecord?.taluk ||
        kgidRecord?.district ||
        '';

      if (
        prev.kgidNo === nextKgid &&
        prev.name === nextName &&
        prev.designation === nextDesignation &&
        prev.workPlace === nextWorkPlace &&
        prev.mobile === nextMobile &&
        prev.place === nextPlace
      ) {
        return prev;
      }

      return {
        ...prev,
        kgidNo: nextKgid,
        name: nextName,
        designation: nextDesignation,
        workPlace: nextWorkPlace,
        mobile: nextMobile,
        place: nextPlace,
      };
    });

    const userTaluk = profile?.taluk || kgidRecord?.taluk || '';
    const matchedDdo = getTalukDdoByName(userTaluk);
    if (matchedDdo) {
      setForm16Details((prev) => {
        const nextSelectedTaluk = prev.selectedTaluk || matchedDdo.taluk;
        const nextEmployerName = prev.employerName || matchedDdo.employerName;
        const nextEmployerAddress = prev.employerAddress || matchedDdo.employerAddress;
        const nextEmployerPincode = prev.employerPincode || matchedDdo.employerPincode;
        const nextDeductorTan = prev.deductorTan || matchedDdo.deductorTan;
        const nextDdoPlace = prev.ddoPlace || matchedDdo.ddoPlace;
        const nextDdoFullDesignation = prev.ddoFullDesignation || matchedDdo.ddoFullDesignation;

        if (
          prev.selectedTaluk === nextSelectedTaluk &&
          prev.employerName === nextEmployerName &&
          prev.employerAddress === nextEmployerAddress &&
          prev.employerPincode === nextEmployerPincode &&
          prev.deductorTan === nextDeductorTan &&
          prev.ddoPlace === nextDdoPlace &&
          prev.ddoFullDesignation === nextDdoFullDesignation
        ) {
          return prev;
        }

        return {
          ...prev,
          selectedTaluk: nextSelectedTaluk,
          employerName: nextEmployerName,
          employerAddress: nextEmployerAddress,
          employerPincode: nextEmployerPincode,
          deductorTan: nextDeductorTan,
          ddoPlace: nextDdoPlace,
          ddoFullDesignation: nextDdoFullDesignation,
        };
      });
    }
  }, [profile, effectiveKgid, savedKgidProfiles]);

  // Persist taluk-specific DA implemented months per FY in localStorage
  useEffect(() => {
    saveTalukDaPref(selectedFyId, {
      da1ImplementedMonth: generatorConfig.da1ImplementedMonth,
      da2ImplementedMonth: generatorConfig.da2ImplementedMonth,
    });
  }, [selectedFyId, generatorConfig.da1ImplementedMonth, generatorConfig.da2ImplementedMonth]);

  // Auto-save full workspace persistently in localStorage (survives reloads & browser restarts)
  useEffect(() => {
    const snapshot: WorkspaceDraftSnapshot = {
      statementHeader,
      form16Details,
      hideZeroColumns,
      generatorConfig,
      rows,
      additionalInputs,
      selectedRegime,
      autoRecalcFromBasic,
      savedAt: lastSavedAt ?? undefined,
    };
    persistWorkspaceLocally(scopeKey, selectedFyId, snapshot);
    saveMasterProfile(scopeKey, statementHeader, form16Details);

    // Also mirror under the employee's KGID key if entered so switching directly to KGID login opens their full data!
    const cleanKgid = statementHeader.kgidNo.trim().toUpperCase();
    if (cleanKgid.length >= 3) {
      const kgidScope = `kgid_${cleanKgid}`;
      if (kgidScope !== scopeKey) {
        persistWorkspaceLocally(kgidScope, selectedFyId, snapshot);
        saveMasterProfile(kgidScope, statementHeader, form16Details);
      }
      registerSavedKgidSummary({
        kgidNo: cleanKgid,
        name: statementHeader.name.trim(),
        designation: statementHeader.designation.trim(),
        workPlace: statementHeader.workPlace.trim(),
      });
    }
  }, [
    scopeKey,
    selectedFyId,
    statementHeader,
    form16Details,
    hideZeroColumns,
    generatorConfig,
    rows,
    additionalInputs,
    selectedRegime,
    autoRecalcFromBasic,
    lastSavedAt,
    registerSavedKgidSummary,
  ]);

  const updateHeaderField = useCallback(
    <K extends keyof StatementHeaderDetails>(field: K, value: StatementHeaderDetails[K]) => {
      setStatementHeader((prev) => ({ ...prev, [field]: value }));
    },
    [],
  );

  const updateForm16Field = useCallback(
    <K extends keyof Form16EmployerDetails>(field: K, value: Form16EmployerDetails[K]) => {
      setForm16Details((prev) => ({ ...prev, [field]: value }));
    },
    [],
  );

  const applyTalukDdoPreset = useCallback((talukName: string) => {
    const matched = getTalukDdoByName(talukName);
    if (!matched) {
      setForm16Details((prev) => ({ ...prev, selectedTaluk: talukName }));
      return;
    }
    setForm16Details((prev) => ({
      ...prev,
      selectedTaluk: matched.taluk,
      employerName: matched.employerName,
      employerAddress: matched.employerAddress,
      employerPincode: matched.employerPincode,
      deductorTan: matched.deductorTan,
      ddoOfficerTitle: matched.ddoOfficerTitle || prev.ddoOfficerTitle || 'B.E.O',
      ddoFullDesignation: matched.ddoFullDesignation,
      ddoPlace: matched.ddoPlace,
      ddoOfficerName: matched.ddoOfficerName ?? prev.ddoOfficerName,
      ddoFatherName: matched.ddoFatherName ?? prev.ddoFatherName,
    }));
    setStatementHeader((prev) =>
      prev.place.trim() ? prev : { ...prev, place: matched.ddoPlace },
    );
  }, []);

  const updateGeneratorField = useCallback(
    <K extends keyof SalaryGeneratorConfig>(field: K, value: SalaryGeneratorConfig[K]) => {
      setGeneratorConfig((prev) => {
        const next: SalaryGeneratorConfig = { ...prev, [field]: value };

        // Automatically resolve official Karnataka 7th Pay increment when Starting Basic Pay changes
        if (field === 'startingBasicPay') {
          const nextBasic = typeof value === 'number' ? value : 0;
          const resolved = lookupSeventhPayIncrement(nextBasic);
          if (resolved) {
            next.incrementHikeAmount = resolved.incrementAmount;
          } else if (nextBasic === 0) {
            next.incrementHikeAmount = 0;
          }
        } else if (field === 'incrementMonth' && value !== 'none' && prev.incrementHikeAmount === 0) {
          const resolved = lookupSeventhPayIncrement(prev.startingBasicPay);
          if (resolved) {
            next.incrementHikeAmount = resolved.incrementAmount;
          }
        }

        return next;
      });
    },
    [],
  );

  const saveAllEmployeeData = useCallback(async (): Promise<{
    savedToCloud: boolean;
    savedAt: string;
  }> => {
    setSavingWorkspace(true);
    const nowIso = new Date().toISOString();
    try {
      const snapshot: WorkspaceDraftSnapshot = {
        statementHeader,
        form16Details,
        hideZeroColumns,
        generatorConfig,
        rows,
        additionalInputs,
        selectedRegime,
        autoRecalcFromBasic,
        savedAt: nowIso,
      };
      persistWorkspaceLocally(scopeKey, selectedFyId, snapshot);
      saveMasterProfile(scopeKey, statementHeader, form16Details);

      const cleanKgid = normalizeKgidNo(statementHeader.kgidNo || effectiveKgid);
      if (cleanKgid.length >= 3) {
        const kgidScope = `kgid_${cleanKgid}`;
        persistWorkspaceLocally(kgidScope, selectedFyId, snapshot);
        saveMasterProfile(kgidScope, statementHeader, form16Details);
        registerSavedKgidSummary({
          kgidNo: cleanKgid,
          name: statementHeader.name.trim(),
          designation: statementHeader.designation.trim(),
          workPlace: statementHeader.workPlace.trim(),
          mobile: statementHeader.mobile.trim(),
        });
      }

      let savedToCloud = false;
      if (scopeUid) {
        await saveEmployeeWorkspace({
          uid: scopeUid,
          kgidNo: cleanKgid || undefined,
          useKgidDocId: isKgidCloudUser,
          financialYear: selectedFyId,
          selectedRegime,
          hideZeroColumns,
          autoRecalcFromBasic,
          statementHeader: statementHeader as unknown as Record<string, unknown>,
          generatorConfig: generatorConfig as unknown as Record<string, unknown>,
          additionalInputs: additionalInputs as unknown as Record<string, unknown>,
          form16Details: form16Details as unknown as Record<string, unknown>,
          rows: rows as unknown as Array<Record<string, unknown>>,
        });
        savedToCloud = true;
      }

      setLastSavedAt(nowIso);
      return { savedToCloud, savedAt: nowIso };
    } finally {
      setSavingWorkspace(false);
    }
  }, [
    scopeKey,
    scopeUid,
    effectiveKgid,
    isKgidCloudUser,
    selectedFyId,
    statementHeader,
    form16Details,
    hideZeroColumns,
    generatorConfig,
    rows,
    additionalInputs,
    selectedRegime,
    autoRecalcFromBasic,
    registerSavedKgidSummary,
  ]);

  const savePermanentDaSchedule = useCallback(async (): Promise<GlobalDaScheduleRecord> => {
    if (!isSuperAdmin) {
      throw new Error('Only Super Admin can save permanent global DA announcements.');
    }
    setSavingGlobalDa(true);
    try {
      const saved = await saveGlobalDaSchedule(
        {
          financialYear: selectedFyId,
          previousDaPercent: generatorConfig.daPercent,
          da1AnnouncementMonth: generatorConfig.da1AnnouncementMonth,
          da1HikePercent: generatorConfig.da1HikePercent,
          da2AnnouncementMonth: generatorConfig.da2AnnouncementMonth,
          da2HikePercent: generatorConfig.da2HikePercent,
        },
        firebaseUser?.email || firebaseUser?.uid || 'super_admin',
      );
      setGlobalDaSchedule(saved);
      return saved;
    } finally {
      setSavingGlobalDa(false);
    }
  }, [
    isSuperAdmin,
    selectedFyId,
    generatorConfig.daPercent,
    generatorConfig.da1AnnouncementMonth,
    generatorConfig.da1HikePercent,
    generatorConfig.da2AnnouncementMonth,
    generatorConfig.da2HikePercent,
    firebaseUser?.email,
    firebaseUser?.uid,
  ]);

  const applyGeneratorToTable = useCallback(
    (overrideConfig?: SalaryGeneratorConfig) => {
      const cfg = overrideConfig ?? generatorConfig;
      if (overrideConfig) {
        setGeneratorConfig(overrideConfig);
      }
      setRows((prevRows) => {
        const specialRows = prevRows.filter((r) => !r.isMonthlyRow);
        return generateAnnualSalaryRows(cfg, startYear, endYear, specialRows);
      });
    },
    [generatorConfig, startYear, endYear],
  );

  const updateCell = useCallback(
    (
      rowIndex: number,
      field: keyof Omit<
        SalaryRow,
        'key' | 'label' | 'isMonthlyRow' | 'grossSalary' | 'totalDed' | 'netPay'
      >,
      value: number,
    ) => {
      setRows((prevRows) => {
        const nextRows = [...prevRows];
        const target = nextRows[rowIndex];
        if (!target) return prevRows;

        const activeDaPercent = target.isMonthlyRow
          ? getActiveDaPercentForMonthIndex(rowIndex, generatorConfig)
          : generatorConfig.daPercent;
        const activeHraPercent = target.isMonthlyRow
          ? getActiveHraPercentForMonthIndex(rowIndex, generatorConfig)
          : generatorConfig.hraPercent;

        nextRows[rowIndex] = updateSalaryRowCell(target, field, value, {
          daPercent: activeDaPercent,
          hraPercent: activeHraPercent,
          isNpsEmployee: generatorConfig.isNpsEmployee,
          autoRecalcFromBasic,
        });
        return nextRows;
      });
    },
    [generatorConfig, autoRecalcFromBasic],
  );

  const applyFieldToAllMonthlyRows = useCallback(
    (
      field: keyof Omit<
        SalaryRow,
        'key' | 'label' | 'isMonthlyRow' | 'grossSalary' | 'totalDed' | 'netPay'
      >,
      value: number,
    ) => {
      setRows((prevRows) =>
        applyFirstRowFieldToAllMonthlyRows(
          prevRows,
          field,
          value,
          generatorConfig,
          autoRecalcFromBasic,
        ),
      );
    },
    [generatorConfig, autoRecalcFromBasic],
  );

  const resetTableToZero = useCallback(() => {
    const zeroConfig: SalaryGeneratorConfig = {
      ...DEFAULT_SALARY_GENERATOR_CONFIG,
      daPercent: globalDaSchedule?.previousDaPercent ?? DEFAULT_SALARY_GENERATOR_CONFIG.daPercent,
      da1AnnouncementMonth:
        globalDaSchedule?.da1AnnouncementMonth ??
        DEFAULT_SALARY_GENERATOR_CONFIG.da1AnnouncementMonth,
      da1HikePercent:
        globalDaSchedule?.da1HikePercent ?? DEFAULT_SALARY_GENERATOR_CONFIG.da1HikePercent,
      da2AnnouncementMonth:
        globalDaSchedule?.da2AnnouncementMonth ??
        DEFAULT_SALARY_GENERATOR_CONFIG.da2AnnouncementMonth,
      da2HikePercent:
        globalDaSchedule?.da2HikePercent ?? DEFAULT_SALARY_GENERATOR_CONFIG.da2HikePercent,
      startingBasicPay: 0,
      incrementHikeAmount: 0,
      elEncashmentMonth: 'none',
      elEncashmentDays: 15,
      transferMonth: 'none',
      transferHraPercent: 15,
      transferNewPlace: '',
      otha: 0,
      ma: 0,
      fpa: 0,
      splPay: 0,
      gis: 0,
      pt: 0,
      lic: 0,
      kgid: 0,
      gpf: 0,
      it: 0,
      rop: 0,
      kass: 0,
      localRecovery: 0,
      othersDed: 0,
      faAmountTaken: 0,
      faRecoveryStartMonth: 'Mar',
    };
    setGeneratorConfig(zeroConfig);
    setRows(generateAnnualSalaryRows(zeroConfig, startYear, endYear));
    setAdditionalInputs({ ...DEFAULT_TAX_ADDITIONAL_INPUTS });
  }, [startYear, endYear, globalDaSchedule]);

  const updateAdditionalInput = useCallback(
    <K extends keyof TaxAdditionalInputs>(field: K, value: number) => {
      const clean = Number.isFinite(value) && value >= 0 ? Math.round(value) : 0;
      setAdditionalInputs((prev) => ({ ...prev, [field]: clean }));
    },
    [],
  );

  // Live previews computed from current generatorConfig & projected monthly rows
  const previewMonthlyRows = useMemo(
    () => generateAnnualSalaryRows(generatorConfig, startYear, endYear).slice(0, 12),
    [generatorConfig, startYear, endYear],
  );

  const daArrearsPreview = useMemo(
    () => computeDaArrearsDetail(previewMonthlyRows, generatorConfig, startYear, endYear),
    [previewMonthlyRows, generatorConfig, startYear, endYear],
  );

  const elEncashmentPreview = useMemo(() => {
    const liveMonthly = rows.slice(0, 12);
    const sourceRows = liveMonthly.some((r) => r.grossSalary > 0)
      ? liveMonthly
      : previewMonthlyRows;
    return calculateElEncashment(
      sourceRows,
      generatorConfig.elEncashmentMonth,
      generatorConfig.elEncashmentDays,
    );
  }, [
    rows,
    previewMonthlyRows,
    generatorConfig.elEncashmentMonth,
    generatorConfig.elEncashmentDays,
  ]);

  const faRecoverySummary = useMemo(
    () =>
      computeFaRecoverySummary(
        generatorConfig.faAmountTaken,
        generatorConfig.faRecoveryStartMonth,
        startYear,
        endYear,
      ),
    [generatorConfig.faAmountTaken, generatorConfig.faRecoveryStartMonth, startYear, endYear],
  );

  const transferHraSummary = useMemo(
    () => computeTransferHraSummary(generatorConfig, startYear, endYear),
    [
      generatorConfig.hraPercent,
      generatorConfig.transferMonth,
      generatorConfig.transferHraPercent,
      generatorConfig.transferNewPlace,
      startYear,
      endYear,
    ],
  );

  const salaryTotals = useMemo(() => calculateSalaryTotals(rows), [rows]);

  const taxComparison = useMemo(
    () => compareTaxRegimes(salaryTotals, additionalInputs, selectedFyId),
    [salaryTotals, additionalInputs, selectedFyId],
  );

  const activeTaxResult =
    selectedRegime === 'new' ? taxComparison.newRegime : taxComparison.oldRegime;

  const value = useMemo<TaxWorkspaceContextValue>(
    () => ({
      selectedFyId,
      statementHeader,
      setStatementHeader,
      updateHeaderField,
      generatorConfig,
      setGeneratorConfig,
      updateGeneratorField,
      rows,
      salaryTotals,
      daArrearsPreview,
      elEncashmentPreview,
      faRecoverySummary,
      transferHraSummary,
      globalDaSchedule,
      savingGlobalDa,
      savePermanentDaSchedule,
      savingWorkspace,
      lastSavedAt,
      saveAllEmployeeData,
      autoRecalcFromBasic,
      setAutoRecalcFromBasic,
      applyGeneratorToTable,
      updateCell,
      applyFieldToAllMonthlyRows,
      resetTableToZero,
      additionalInputs,
      updateAdditionalInput,
      selectedRegime,
      setSelectedRegime,
      hideZeroColumns,
      setHideZeroColumns,
      form16Details,
      updateForm16Field,
      applyTalukDdoPreset,
      taxComparison,
      activeTaxResult,
    }),
    [
      selectedFyId,
      statementHeader,
      updateHeaderField,
      generatorConfig,
      updateGeneratorField,
      rows,
      salaryTotals,
      daArrearsPreview,
      elEncashmentPreview,
      faRecoverySummary,
      transferHraSummary,
      globalDaSchedule,
      savingGlobalDa,
      savePermanentDaSchedule,
      savingWorkspace,
      lastSavedAt,
      saveAllEmployeeData,
      autoRecalcFromBasic,
      applyGeneratorToTable,
      updateCell,
      applyFieldToAllMonthlyRows,
      resetTableToZero,
      additionalInputs,
      updateAdditionalInput,
      selectedRegime,
      hideZeroColumns,
      form16Details,
      updateForm16Field,
      applyTalukDdoPreset,
      taxComparison,
      activeTaxResult,
    ],
  );

  return <TaxWorkspaceContext.Provider value={value}>{children}</TaxWorkspaceContext.Provider>;
};

export function useTaxWorkspace(): TaxWorkspaceContextValue {
  const ctx = useContext(TaxWorkspaceContext);
  if (!ctx) {
    throw new Error('useTaxWorkspace must be used within a TaxWorkspaceProvider');
  }
  return ctx;
}
