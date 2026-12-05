import type { ModuleGroup, ModuleId } from '../types';

export interface ModuleDefinition {
  id: ModuleId;
  group: ModuleGroup;
  phase: 1 | 2 | 3 | 4;
  implementedInPhase1: boolean;
  awaitingPdfFormat?: boolean;
  quickAccess?: boolean;
  adminOnly?: boolean;
  labelKn: string;
  labelEn: string;
  shortDescKn: string;
  shortDescEn: string;
  plannedItemsKn: string[];
  plannedItemsEn: string[];
  verificationNoteKn?: string;
  verificationNoteEn?: string;
}

export const MODULE_GROUPS: Array<{
  id: ModuleGroup;
  labelKn: string;
  labelEn: string;
}> = [
  { id: 'overview', labelKn: 'ಮುಖ್ಯಾಂಶ', labelEn: 'Overview' },
  { id: 'tax_workspace', labelKn: 'ಆದಾಯ ತೆರಿಗೆ ಕಾರ್ಯಕ್ಷೇತ್ರ', labelEn: 'Income Tax Workspace' },
  { id: 'account', labelKn: 'ಖಾತೆ ಮತ್ತು ದಾಖಲೆಗಳು', labelEn: 'Account & Files' },
];

export const MODULES: ModuleDefinition[] = [
  {
    id: 'dashboard',
    group: 'overview',
    phase: 1,
    implementedInPhase1: true,
    labelKn: 'ಡ್ಯಾಶ್‌ಬೋರ್ಡ್',
    labelEn: 'Dashboard',
    shortDescKn: 'ಆದಾಯ ತೆರಿಗೆ ಕಾರ್ಯಕ್ಷೇತ್ರದ ಮುಖ್ಯ ಅವಲೋಕನ ಮತ್ತು ತ್ವರಿತ ಪ್ರವೇಶ',
    shortDescEn: 'Focused tax calculation workspace overview and quick tools',
    plannedItemsKn: [],
    plannedItemsEn: [],
  },
  {
    id: 'annual_salary',
    group: 'tax_workspace',
    phase: 2,
    implementedInPhase1: true,
    awaitingPdfFormat: false,
    quickAccess: true,
    labelKn: 'ವಾರ್ಷಿಕ ವೇತನ ಪಟ್ಟಿ',
    labelEn: 'Annual Salary Sheet',
    shortDescKn: 'ಮೂಲ ವೇತನ ಆಧಾರಿತ ಡೈನಮಿಕ್ DA%, HRA%, NPS (10%), ವೇತನ ಬಡ್ತಿ ತಿಂಗಳು, EL ಎನ್‌ಕ್ಯಾಶ್‌ಮೆಂಟ್ ಮತ್ತು ಕಡಿತಗಳು',
    shortDescEn: 'Dynamic Mar–Feb salary sheet with Increment Month, DA%, HRA%, NPS (10% of Basic+DA), EL & deductions',
    plannedItemsKn: [],
    plannedItemsEn: [],
  },
  {
    id: 'income_tax',
    group: 'tax_workspace',
    phase: 2,
    implementedInPhase1: true,
    quickAccess: true,
    labelKn: 'ಆದಾಯ ತೆರಿಗೆ ಲೆಕ್ಕಾಚಾರ',
    labelEn: 'Income Tax Calculator',
    shortDescKn: 'ಹಳೆಯ ಮತ್ತು ಹೊಸ ತೆರಿಗೆ ಪದ್ಧತಿ ಹೋಲಿಕೆ ಹಾಗೂ ಅಧಿಕೃತ ಮಾದರಿಯ A4 ಟ್ಯಾಕ್ಸ್ ಸ್ಟೇಟ್‌ಮೆಂಟ್ ಮುದ್ರಣ',
    shortDescEn: 'Old vs New regime comparison and printable A4 official Income Tax Calculation statement',
    plannedItemsKn: [],
    plannedItemsEn: [],
  },
  {
    id: 'form_16',
    group: 'tax_workspace',
    phase: 3,
    implementedInPhase1: true,
    quickAccess: true,
    labelKn: 'ಫಾರಂ ನಂ. 16 (ಜನರೇಟ್ / PDF)',
    labelEn: 'Form No. 16 (Generate / PDF)',
    shortDescKn: 'Part A + Part B + ಹಳೆಯ/ಹೊಸ ತೆರಿಗೆ ಸಂಕ್ಷಿಪ್ತ ಹೋಲಿಕೆಯೊಂದಿಗೆ ಅಧಿಕೃತ ಫಾರಂ ನಂ. 16 A4 PDF ಮತ್ತು WhatsApp ಹಂಚಿಕೆ',
    shortDescEn: 'Official Form No. 16 (Part A & B + Short Old/New comparison) with A4 PDF download & WhatsApp image share',
    plannedItemsKn: [
      'ವಾರ್ಷಿಕ ವೇತನ ಪಟ್ಟಿ ಮತ್ತು ಕಡಿತಗಳ ಆಧಾರದ ಮೇಲೆ ಸಂಪೂರ್ಣ ಫಾರಂ ನಂ. 16 ಜನರೇಟರ್ ಮತ್ತು A4 PDF ಡೌನ್‌ಲೋಡ್',
      'ಈಗಾಗಲೇ ಇರುವ ಫಾರಂ ನಂ. 16 (PDF) ಅನ್ನು ಅಪ್‌ಲೋಡ್ ಮಾಡಿ ಶಿಕ್ಷಕರ ವೇತನ ಮತ್ತು ಕಡಿತದ ಮಾಹಿತಿಯನ್ನು ಓದಿ ಆದಾಯ ತೆರಿಗೆ ಲೆಕ್ಕಾಚಾರ ಮಾಡುವ ಸೌಲಭ್ಯ',
      'ಅಪ್‌ಲೋಡ್ ಮಾಡಿದ ಫಾರಂ 16 ಮೌಲ್ಯಗಳನ್ನು ಬಳಕೆದಾರರು ಪರಿಶೀಲಿಸಿ ತಿದ್ದುಪಡಿ ಮಾಡುವ ಪೂರ್ವವೀಕ್ಷಣೆ ಹಂತ',
      'ಕನ್ನಡ ಮತ್ತು ಇಂಗ್ಲಿಷ್ ಎರಡೂ ಭಾಷೆಗಳಲ್ಲಿ ಮುದ್ರಣ ಯೋಗ್ಯ ಟ್ಯಾಕ್ಸ್ ಫಾರಂ ರಚನೆ',
    ],
    plannedItemsEn: [
      'Generate structured Form 16 statements from the Annual Salary Sheet with A4 PDF download',
      'Upload an existing Form 16 PDF to extract salary & deduction figures and run deterministic Income Tax calculation',
      'Editable review step so employees/DDOs verify extracted Form 16 values before computing tax',
      'Clean A4 print and PDF download with full Kannada Unicode support',
    ],
  },
  {
    id: 'bulk_tax',
    group: 'tax_workspace',
    phase: 3,
    implementedInPhase1: false,
    quickAccess: true,
    labelKn: 'ಬಲ್ಕ್ ಟ್ಯಾಕ್ಸ್ (Excel ಅಪ್‌ಲೋಡ್)',
    labelEn: 'Bulk Excel Tax & Forms',
    shortDescKn: 'ಶಿಕ್ಷಕರ Excel ವೇತನ ಪಟ್ಟಿ ಅಪ್‌ಲೋಡ್ ಮಾಡಿ ಎಲ್ಲರ ಟ್ಯಾಕ್ಸ್ ಲೆಕ್ಕಾಚಾರ ಮತ್ತು ಬಲ್ಕ್ ಫಾರಂ ಡೌನ್‌ಲೋಡ್',
    shortDescEn: 'Upload teachers Excel salary sheet for mass tax calculation and bulk downloadable forms',
    plannedItemsKn: [
      'ಶಿಕ್ಷಕರ ಹೆಸರುಗಳು ಮತ್ತು ವೇತನ ವಿವರಗಳಿರುವ Excel (.xlsx / .csv) ಡಾಟಾ ಶೀಟ್ ಅಪ್‌ಲೋಡ್',
      'ಒಂದೇ ಕ್ಲಿಕ್‌ನಲ್ಲಿ ಪ್ರತಿಯೊಬ್ಬ ಶಿಕ್ಷಕರ ಹಳೆಯ ಮತ್ತು ಹೊಸ ತೆರಿಗೆ ಪದ್ಧತಿ ಮಾಸ್ ಕ್ಯಾಲ್ಕುಲೇಷನ್',
      'ಪ್ರತಿಯೊಬ್ಬ ಶಿಕ್ಷಕರಿಗೆ ಪ್ರತ್ಯೇಕ ಟ್ಯಾಕ್ಸ್ ಫಾರಂ / ಫಾರಂ 16 ಬಲ್ಕ್ ಜನರೇಷನ್ ಮತ್ತು ಡೌನ್‌ಲೋಡ್ (ZIP / PDF / Excel ಸಾರಾಂಶ)',
      'ಅಪ್‌ಲೋಡ್ ಮಾಡುವ ಮೊದಲು ದೋಷ ತಪಾಸಣೆ (Validation) ಮತ್ತು ಸಿದ್ಧ Excel ಟೆಂಪ್ಲೇಟ್ ಡೌನ್‌ಲೋಡ್',
    ],
    plannedItemsEn: [
      'Upload an Excel (.xlsx / .csv) datasheet containing teachers’ names and salary/deduction details',
      'Automated mass Income Tax calculation for every teacher in a single batch',
      'Bulk generation & download of individual Tax Forms / Form 16 PDFs plus consolidated Excel tax summary',
      'Downloadable standard Excel template with row-by-row validation before generating forms',
    ],
  },
  {
    id: 'my_documents',
    group: 'account',
    phase: 4,
    implementedInPhase1: false,
    labelKn: 'ನನ್ನ ದಾಖಲೆಗಳು',
    labelEn: 'My Documents',
    shortDescKn: 'ಉಳಿಸಿದ ಟ್ಯಾಕ್ಸ್ ಫಾರಂಗಳು, ಫಾರಂ 16 ಮತ್ತು ಅಪ್‌ಲೋಡ್ ಮಾಡಿದ ಶೀಟ್‌ಗಳ ಖಾಸಗಿ ಸಂಗ್ರಹ',
    shortDescEn: 'Private UID-scoped storage for saved Tax Forms, Form 16s, and salary sheets',
    plannedItemsKn: [
      'ಬಳಕೆದಾರರ UID ಗೆ ಮಾತ್ರ ಸೀಮಿತವಾದ ಸುರಕ್ಷಿತ ದಾಖಲೆಗಳ ಸಂಗ್ರಹ (users/{uid}/documents)',
      'ಜನರೇಟ್ ಮಾಡಿದ ಫಾರಂ 16, ವಾರ್ಷಿಕ ವೇತನ ಪಟ್ಟಿ ಮತ್ತು ಆದಾಯ ತೆರಿಗೆ ವರದಿಗಳ ಸುರಕ್ಷಿತ ಪಟ್ಟಿ',
      'ಸಾರ್ವಜನಿಕ ಪ್ರವೇಶವಿಲ್ಲ — ಕೇವಲ ಲಾಗಿನ್ ಆದ ಖಾತೆದಾರರಿಗೆ ಮಾತ್ರ ಡೌನ್‌ಲೋಡ್ ಅನುಮತಿ',
    ],
    plannedItemsEn: [
      'Protected storage scoped strictly to users/{uid}/documents/{documentId}',
      'Organized archive of generated Form 16s, Annual Salary Sheets, and Tax Computation PDFs',
      'Zero public access — authenticated owner-only download enforced by Security Rules',
    ],
  },
  {
    id: 'my_profile',
    group: 'account',
    phase: 1,
    implementedInPhase1: true,
    labelKn: 'ನನ್ನ ಪ್ರೊಫೈಲ್',
    labelEn: 'My Profile',
    shortDescKn: 'ನೌಕರರ ವೈಯಕ್ತಿಕ ಮತ್ತು ಸೇವಾ ವಿವರಗಳ ವೀಕ್ಷಣೆ ಹಾಗೂ ತಿದ್ದುಪಡಿ',
    shortDescEn: 'View and update your registered employee service profile',
    plannedItemsKn: [],
    plannedItemsEn: [],
  },
  {
    id: 'settings',
    group: 'account',
    phase: 1,
    implementedInPhase1: true,
    labelKn: 'ಸೆಟ್ಟಿಂಗ್ಸ್',
    labelEn: 'Settings',
    shortDescKn: 'ಭಾಷೆ ಆಯ್ಕೆ, ಆ್ಯಪ್ ಇನ್‌ಸ್ಟಾಲ್ (PWA), ಗೌಪ್ಯತೆ ಮತ್ತು ಲಾಗ್‌ಔಟ್',
    shortDescEn: 'Language preference, PWA installation, privacy info, and sign out',
    plannedItemsKn: [],
    plannedItemsEn: [],
  },
  {
    id: 'admin_dashboard',
    group: 'account',
    phase: 4,
    implementedInPhase1: false,
    adminOnly: true,
    labelKn: 'ಅಡ್ಮಿನ್ ಡ್ಯಾಶ್‌ಬೋರ್ಡ್',
    labelEn: 'Admin Dashboard',
    shortDescKn: 'ನೋಂದಾಯಿತ ಬಳಕೆದಾರರು, ತೆರಿಗೆ ನಿಯಮಗಳು ಮತ್ತು ಅಧಿಕೃತ ಸೂಚನೆಗಳ ನಿರ್ವಹಣೆ',
    shortDescEn: 'Super Admin controls for registered users, FY tax rules, and notices',
    plannedItemsKn: [
      'ನೋಂದಾಯಿತ ನೌಕರರ ಪಟ್ಟಿ ಮತ್ತು ಸುರಕ್ಷಿತ ಪಾತ್ರ (Role) ನಿರ್ವಹಣೆ',
      'ಆರ್ಥಿಕ ವರ್ಷದ ತೆರಿಗೆ ಸ್ಲ್ಯಾಬ್‌ಗಳು, DA% ಮತ್ತು HRA% ಪೂರ್ವನಿಯೋಜಿತ ನಿಯಮಗಳ ನಿರ್ವಹಣೆ',
      'ಅಧಿಕೃತ ಸೂಚನೆಗಳ ಪ್ರಕಟಣೆ ಮತ್ತು ಮೂಲಭೂತ ಬಳಕೆ ಅಂಕಿಅಂಶಗಳು',
    ],
    plannedItemsEn: [
      'Registered employee management and secure role administration',
      'Configure verified Financial Year tax rules and default DA%/HRA% presets',
      'Official announcements publishing and basic platform usage statistics',
    ],
  },
];

export const VALID_MODULE_IDS = new Set<ModuleId>(MODULES.map((m) => m.id));

export function getModuleById(id: ModuleId): ModuleDefinition {
  return MODULES.find((m) => m.id === id) ?? MODULES[0];
}
