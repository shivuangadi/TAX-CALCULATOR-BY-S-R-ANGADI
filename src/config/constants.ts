import type { EmployeeCategory, FinancialYearOption } from '../types';

export const BOOTSTRAPPED_ADMIN_EMAIL = 'shivu.angadi@gmail.com';

// Synchronized verbatim with firebase-blueprint.json & firestore.rules
export const USER_FIELD_LIMITS = {
  nameMin: 2,
  nameMax: 120,
  emailMax: 160,
  mobileMax: 20,
  mobilePattern: /^$|^[0-9+\-\s]{10,15}$/,
  designationMin: 2,
  designationMax: 120,
  departmentMin: 2,
  departmentMax: 120,
  districtMin: 2,
  districtMax: 80,
  talukMax: 80,
  schoolOrOfficeMax: 160,
} as const;

export const FINANCIAL_YEARS: FinancialYearOption[] = [
  {
    id: 'FY2026-27',
    financialYear: '2026-27',
    assessmentYear: '2027-28',
    labelKn: 'ಆರ್ಥಿಕ ವರ್ಷ 2026-27 (AY 2027-28)',
    labelEn: 'FY 2026-27 (AY 2027-28)',
  },
  {
    id: 'FY2025-26',
    financialYear: '2025-26',
    assessmentYear: '2026-27',
    labelKn: 'ಆರ್ಥಿಕ ವರ್ಷ 2025-26 (AY 2026-27)',
    labelEn: 'FY 2025-26 (AY 2026-27)',
  },
  {
    id: 'FY2024-25',
    financialYear: '2024-25',
    assessmentYear: '2025-26',
    labelKn: 'ಆರ್ಥಿಕ ವರ್ಷ 2024-25 (AY 2025-26)',
    labelEn: 'FY 2024-25 (AY 2025-26)',
  },
];

export const DEFAULT_FINANCIAL_YEAR_ID = 'FY2026-27';

export const EMPLOYEE_CATEGORIES: Array<{
  value: EmployeeCategory;
  labelKn: string;
  labelEn: string;
}> = [
  {
    value: 'govt_teacher',
    labelKn: 'ಸರ್ಕಾರಿ ಶಿಕ್ಷಕರು',
    labelEn: 'Government Teacher',
  },
  {
    value: 'govt_employee',
    labelKn: 'ಸರ್ಕಾರಿ ನೌಕರರು',
    labelEn: 'Government Employee',
  },
  {
    value: 'other_eligible_staff',
    labelKn: 'ಇತರೆ ಅರ್ಹ ಸರ್ಕಾರಿ ಸಿಬ್ಬಂದಿ',
    labelEn: 'Other Eligible Government Staff',
  },
];

export const BELAGAVI_TALUKS: Array<{ value: string; labelKn: string; labelEn: string }> = [
  { value: 'Belagavi', labelKn: 'ಬೆಳಗಾವಿ', labelEn: 'Belagavi' },
  { value: 'Athani', labelKn: 'ಅಥಣಿ', labelEn: 'Athani' },
  { value: 'Bailhongal', labelKn: 'ಬೈಲಹೊಂಗಲ', labelEn: 'Bailhongal' },
  { value: 'Chikkodi', labelKn: 'ಚಿಕ್ಕೋಡಿ', labelEn: 'Chikkodi' },
  { value: 'Gokak', labelKn: 'ಗೋಕಾಕ', labelEn: 'Gokak' },
  { value: 'Hukkeri', labelKn: 'ಹುಕ್ಕೇರಿ', labelEn: 'Hukkeri' },
  { value: 'Kagwad', labelKn: 'ಕಾಗವಾಡ', labelEn: 'Kagwad' },
  { value: 'Khanapur', labelKn: 'ಖಾನಾಪುರ', labelEn: 'Khanapur' },
  { value: 'Kittur', labelKn: 'ಕಿತ್ತೂರು', labelEn: 'Kittur' },
  { value: 'Mudalagi', labelKn: 'ಮೂಡಲಗಿ', labelEn: 'Mudalagi' },
  { value: 'Nippani', labelKn: 'ನಿಪ್ಪಾಣಿ', labelEn: 'Nippani' },
  { value: 'Raibag', labelKn: 'ರಾಯಬಾಗ', labelEn: 'Raibag' },
  { value: 'Ramdurg', labelKn: 'ರಾಮದುರ್ಗ', labelEn: 'Ramdurg' },
  { value: 'Savadatti', labelKn: 'ಸವದತ್ತಿ', labelEn: 'Savadatti' },
  { value: 'Yaragatti', labelKn: 'ಯರಗಟ್ಟಿ', labelEn: 'Yaragatti' },
];

export const KARNATAKA_DISTRICTS: Array<{ value: string; labelKn: string; labelEn: string }> = [
  { value: 'Belagavi', labelKn: 'ಬೆಳಗಾವಿ', labelEn: 'Belagavi' },
  { value: 'Bagalkote', labelKn: 'ಬಾಗಲಕೋಟೆ', labelEn: 'Bagalkote' },
  { value: 'Ballari', labelKn: 'ಬಳ್ಳಾರಿ', labelEn: 'Ballari' },
  { value: 'Bengaluru Rural', labelKn: 'ಬೆಂಗಳೂರು ಗ್ರಾಮಾಂತರ', labelEn: 'Bengaluru Rural' },
  { value: 'Bengaluru Urban', labelKn: 'ಬೆಂಗಳೂರು ನಗರ', labelEn: 'Bengaluru Urban' },
  { value: 'Bidar', labelKn: 'ಬೀದರ್', labelEn: 'Bidar' },
  { value: 'Chamarajanagara', labelKn: 'ಚಾಮರಾಜನಗರ', labelEn: 'Chamarajanagara' },
  { value: 'Chikkaballapura', labelKn: 'ಚಿಕ್ಕಬಳ್ಳಾಪುರ', labelEn: 'Chikkaballapura' },
  { value: 'Chikkamagaluru', labelKn: 'ಚಿಕ್ಕಮಗಳೂರು', labelEn: 'Chikkamagaluru' },
  { value: 'Chitradurga', labelKn: 'ಚಿತ್ರದುರ್ಗ', labelEn: 'Chitradurga' },
  { value: 'Dakshina Kannada', labelKn: 'ದಕ್ಷಿಣ ಕನ್ನಡ', labelEn: 'Dakshina Kannada' },
  { value: 'Davanagere', labelKn: 'ದಾವಣಗೆರೆ', labelEn: 'Davanagere' },
  { value: 'Dharwad', labelKn: 'ಧಾರವಾಡ', labelEn: 'Dharwad' },
  { value: 'Gadag', labelKn: 'ಗದಗ', labelEn: 'Gadag' },
  { value: 'Hassan', labelKn: 'ಹಾಸನ', labelEn: 'Hassan' },
  { value: 'Haveri', labelKn: 'ಹಾವೇರಿ', labelEn: 'Haveri' },
  { value: 'Kalaburagi', labelKn: 'ಕಲಬುರಗಿ', labelEn: 'Kalaburagi' },
  { value: 'Kodagu', labelKn: 'ಕೊಡಗು', labelEn: 'Kodagu' },
  { value: 'Kolar', labelKn: 'ಕೋಲಾರ', labelEn: 'Kolar' },
  { value: 'Koppal', labelKn: 'ಕೊಪ್ಪಳ', labelEn: 'Koppal' },
  { value: 'Mandya', labelKn: 'ಮಂಡ್ಯ', labelEn: 'Mandya' },
  { value: 'Mysuru', labelKn: 'ಮೈಸೂರು', labelEn: 'Mysuru' },
  { value: 'Raichur', labelKn: 'ರಾಯಚೂರು', labelEn: 'Raichur' },
  { value: 'Ramanagara', labelKn: 'ರಾಮನಗರ', labelEn: 'Ramanagara' },
  { value: 'Shivamogga', labelKn: 'ಶಿವಮೊಗ್ಗ', labelEn: 'Shivamogga' },
  { value: 'Tumakuru', labelKn: 'ತುಮಕೂರು', labelEn: 'Tumakuru' },
  { value: 'Udupi', labelKn: 'ಉಡುಪಿ', labelEn: 'Udupi' },
  { value: 'Uttara Kannada', labelKn: 'ಉತ್ತರ ಕನ್ನಡ', labelEn: 'Uttara Kannada' },
  { value: 'Vijayanagara', labelKn: 'ವಿಜಯನಗರ', labelEn: 'Vijayanagara' },
  { value: 'Vijayapura', labelKn: 'ವಿಜಯಪುರ', labelEn: 'Vijayapura' },
  { value: 'Yadgir', labelKn: 'ಯಾದಗಿರಿ', labelEn: 'Yadgir' },
];
