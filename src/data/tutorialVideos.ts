import type { ModuleId } from '../types';

export type TutorialVideoId = 'salary_guide' | 'form16_guide';

export type TutorialSceneType =
  | 'salary_header'
  | 'salary_basic_7th_pay'
  | 'salary_hra_da'
  | 'salary_deductions_el'
  | 'salary_apply_table'
  | 'salary_save_pdf'
  | 'form16_autolink'
  | 'form16_taluk_ddo'
  | 'form16_regime_deductions'
  | 'form16_verify_download'
  | 'combined_single_pdf'
  | 'save_share_finish';

export interface TutorialSlide {
  id: string;
  scene: TutorialSceneType;
  stepNumber: number;
  titleKn: string;
  titleEn: string;
  captionKn: string;
  captionEn: string;
  narrationKn: string;
  narrationEn: string;
  highlightKn: string;
  highlightEn: string;
  targetModule?: ModuleId;
}

export interface TutorialVideoSpec {
  id: TutorialVideoId;
  badgeKn: string;
  badgeEn: string;
  titleKn: string;
  titleEn: string;
  subtitleKn: string;
  subtitleEn: string;
  durationLabelKn: string;
  durationLabelEn: string;
  slides: TutorialSlide[];
}

export const TUTORIAL_VIDEOS: TutorialVideoSpec[] = [
  {
    id: 'salary_guide',
    badgeKn: 'ವಿಡಿಯೋ 1 • ವಾರ್ಷಿಕ ವೇತನ ಪಟ್ಟಿ',
    badgeEn: 'Video 1 • Annual Salary Sheet',
    titleKn: 'ವೇತನ ಲೆಕ್ಕಾಚಾರದ ವಿವರಗಳನ್ನು ತುಂಬುವುದು ಮತ್ತು Apply ಮಾಡಿ ವರ್ಷದ ವೇತನ ಪಟ್ಟಿ ಪಡೆಯುವುದು',
    titleEn: 'How to Fill Salary Calculation Fields & Apply to Get Full Year Salary Details',
    subtitleKn: '7ನೇ ವೇತನ ಇಂಕ್ರಿಮೆಂಟ್, DA ಬಾಕಿ, HRA ವರ್ಗಾವಣೆ, EL, NPS ಮತ್ತು A4 PDF ಹಂತ-ಹಂತದ ಮಾರ್ಗದರ್ಶಿ',
    subtitleEn: 'Step-by-step walkthrough: 7th Pay auto-increment, DA arrears, HRA transfer, EL, NPS & A4 PDF',
    durationLabelKn: '6 ಹಂತಗಳು • ಕನ್ನಡ & English ಧ್ವನಿ',
    durationLabelEn: '6 Animated Slides • Kannada & English Voice',
    slides: [
      {
        id: 'sal_1',
        scene: 'salary_header',
        stepNumber: 1,
        titleKn: 'ಹಂತ 1: ವಾರ್ಷಿಕ ವೇತನ ಪಟ್ಟಿ ತೆರೆಯಿರಿ ಮತ್ತು ನೌಕರರ ವಿವರ ಹಾಕಿ',
        titleEn: 'Step 1: Open Annual Salary Sheet & Enter Employee Details',
        captionKn: 'ಡ್ಯಾಶ್‌ಬೋರ್ಡ್‌ನಿಂದ "ವಾರ್ಷಿಕ ವೇತನ ಪಟ್ಟಿ" ತೆರೆದು KGID, ಹೆಸರು, ಹುದ್ದೆ, ಶಾಲೆ ಮತ್ತು PAN ನಮೂದಿಸಿ.',
        captionEn: 'Open Annual Salary Sheet from Dashboard and enter KGID No., Name, Designation, Work Place & PAN.',
        narrationKn:
          'ನಮಸ್ಕಾರ! ಟ್ಯಾಕ್ಸ್ ಕ್ಯಾಲ್ಕುಲೇಟರ್ ಆ್ಯಪ್‌ಗೆ ಸ್ವಾಗತ. ಮೊದಲನೆಯದಾಗಿ ಡ್ಯಾಶ್‌ಬೋರ್ಡ್‌ನಿಂದ ವಾರ್ಷಿಕ ವೇತನ ಪಟ್ಟಿ ಬಟನ್ ಒತ್ತಿ. ಮೇಲ್ಭಾಗದಲ್ಲಿ ನಿಮ್ಮ ಕೆಜಿಐಡಿ ಸಂಖ್ಯೆ, ಹೆಸರು, ಹುದ್ದೆ, ಶಾಲೆ ಅಥವಾ ಕಚೇರಿ ಹೆಸರು ಮತ್ತು ಪ್ಯಾನ್ ಕಾರ್ಡ್ ಸಂಖ್ಯೆಯನ್ನು ನಮೂದಿಸಿ.',
        narrationEn:
          'Namaskara! Welcome to Tax Calculator by S R Angadi. First, open the Annual Salary Sheet from the Dashboard banner. At the top, fill in your KGID number, full name, designation, work place, and PAN card number.',
        highlightKn: 'KGID No. • Name • Designation • Work Place • PAN',
        highlightEn: 'KGID No. • Name • Designation • Work Place • PAN',
        targetModule: 'annual_salary',
      },
      {
        id: 'sal_2',
        scene: 'salary_basic_7th_pay',
        stepNumber: 2,
        titleKn: 'ಹಂತ 2: ಮೂಲ ವೇತನ ಮತ್ತು 7ನೇ ವೇತನ ಆಯೋಗದ ಸ್ವಯಂಚಾಲಿತ ಬಡ್ತಿ',
        titleEn: 'Step 2: Enter Starting Basic Pay & Auto 7th Pay Increment',
        captionKn: 'ಮಾರ್ಚ್ ಮೂಲ ವೇತನ ಹಾಕಿದ ತಕ್ಷಣ 7ನೇ ವೇತನ ಆಯೋಗದ ನಿಖರ ಇಂಕ್ರಿಮೆಂಟ್ ಸ್ವಯಂಚಾಲಿತವಾಗಿ ಭರ್ತಿಯಾಗುತ್ತದೆ.',
        captionEn: 'Enter March Basic Pay — official 7th Pay increment auto-fills immediately. Then pick your Increment Month.',
        narrationKn:
          'ಈಗ ನಿಮ್ಮ ಮಾರ್ಚ್ ತಿಂಗಳ ಮೂಲ ವೇತನವನ್ನು ನಮೂದಿಸಿ, ಉದಾಹರಣೆಗೆ ಐವತ್ತನಾಲ್ಕು ಸಾವಿರದ ನೂರಾ ಎಪ್ಪತ್ತೈದು ರೂಪಾಯಿ. ಕರ್ನಾಟಕ ಏಳನೇ ವೇತನ ಆಯೋಗದ ಚಾರ್ಟ್ ಪ್ರಕಾರ ನಿಮ್ಮ ನಿಖರ ಇಂಕ್ರಿಮೆಂಟ್ ಮೊತ್ತ ಸ್ವಯಂಚಾಲಿತವಾಗಿ ಬರುತ್ತದೆ. ನಂತರ ನಿಮ್ಮ ವೇತನ ಬಡ್ತಿ ತಿಂಗಳನ್ನು ಆಯ್ಕೆ ಮಾಡಿ.',
        narrationEn:
          'Now enter your March Starting Basic Pay, for example 54,175 rupees. Based on the official Karnataka 7th Pay Commission chart, your exact increment amount fills automatically. Next, select your Month of Increment such as July.',
        highlightKn: '₹54,175 + ₹1,375 (7th Pay Auto) → ₹55,550',
        highlightEn: '₹54,175 + ₹1,375 (7th Pay Auto) → ₹55,550',
        targetModule: 'annual_salary',
      },
      {
        id: 'sal_3',
        scene: 'salary_hra_da',
        stepNumber: 3,
        titleKn: 'ಹಂತ 3: HRA ವಲಯ, ವರ್ಗಾವಣೆ ಮತ್ತು DA ಬಾಕಿ ಸೆಟ್ಟಿಂಗ್ಸ್',
        titleEn: 'Step 3: Choose HRA Slab, Mid-Year Transfer & DA Arrears',
        captionKn: 'HRA 7.5%, 15% ಅಥವಾ 20% ಆಯ್ಕೆ ಮಾಡಿ. ವರ್ಗಾವಣೆಯಾಗಿದ್ದರೆ ತಿಂಗಳು ಮತ್ತು ಹೊಸ ವಲಯ ಗುರುತಿಸಿ. DA 14.25% + 1.5% + 2.25% ಸಿದ್ಧವಾಗಿರುತ್ತದೆ.',
        captionEn: 'Select HRA Category C (7.5%), B (15%), or A (20%). Mark Transfer Month if moved. DA 14.25% + 1.5% + 2.25% is pre-configured.',
        narrationKn:
          'ಮುಂದೆ ನಿಮ್ಮ ಹೆಚ್ ಆರ್ ಎ ಸ್ಲ್ಯಾಬ್ ಆಯ್ಕೆ ಮಾಡಿ, ಏಳೂವರೆ, ಹದಿನೈದು ಅಥವಾ ಇಪ್ಪತ್ತು ಶೇಕಡಾ. ಈ ವರ್ಷ ನೀವು ಬೇರೆ ವಲಯಕ್ಕೆ ವರ್ಗಾವಣೆಯಾಗಿದ್ದರೆ ವರ್ಗಾವಣೆ ತಿಂಗಳು ಮತ್ತು ಹೊಸ ವಲಯವನ್ನು ಗುರುತಿಸಿ. ಡಿಎ ಶೇಕಡಾ ಹದಿನಾಲ್ಕು ದಶಾಂಶ ಎರಡು ಐದು, ಜನವರಿ ಒಂದು ದಶಾಂಶ ಐದು ಮತ್ತು ಎರಡನೇ ಡಿಎ ಎರಡು ದಶಾಂಶ ಎರಡು ಐದು ಈಗಾಗಲೇ ಸೇವ್ ಆಗಿರುತ್ತದೆ; ಕೇವಲ ನಿಮ್ಮ ತಾಲೂಕಿನಲ್ಲಿ ಜಾರಿಯಾದ ತಿಂಗಳನ್ನು ಆಯ್ಕೆ ಮಾಡಿ.',
        narrationEn:
          'Next, select your HRA slab: 7.5 percent, 15 percent, or 20 percent. If you were transferred to another HRA zone during the year, mark the transfer month and new zone. DA percentages 14.25, plus 1.5, plus 2.25 are already pre-filled — just choose the months DA was implemented in your taluk.',
        highlightKn: 'DA 14.25% → 15.75% → 18.00% • Auto DA-Arr-I & II',
        highlightEn: 'DA 14.25% → 15.75% → 18.00% • Auto DA-Arr-I & II',
        targetModule: 'annual_salary',
      },
      {
        id: 'sal_4',
        scene: 'salary_deductions_el',
        stepNumber: 4,
        titleKn: 'ಹಂತ 4: ಮಾಸಿಕ ಕಡಿತಗಳು, EL ಎನ್‌ಕ್ಯಾಶ್‌ಮೆಂಟ್ ಮತ್ತು ಹಬ್ಬದ ಮುಂಗಡ',
        titleEn: 'Step 4: Monthly Deductions, EL Encashment & Festival Advance',
        captionKn: 'NPS 10%, EGIS ₹480, PT ₹200, LIC, KGID, KGID Loan ನಮೂದಿಸಿ. EL ಪಡೆದ ತಿಂಗಳು ಹಾಕಿದರೆ ಅರ್ಧ ವೇತನ ಶೂನ್ಯ ಕಡಿತದೊಂದಿಗೆ ಬರುತ್ತದೆ.',
        captionEn: 'Check NPS 10%, EGIS ₹480, PT ₹200, LIC, KGID & KGID Loan. Select EL Encashment month (15 days = half per column, zero deductions) and Festival Advance if taken.',
        narrationKn:
          'ಈಗ ಮಾಸಿಕ ಕಡಿತಗಳಲ್ಲಿ ಎನ್ ಪಿ ಎಸ್ ಹತ್ತು ಶೇಕಡಾ, ಇಜಿಐಎಸ್ ನಾನೂರಾ ಎಂಬತ್ತು ರೂಪಾಯಿ, ಪಿಟಿ ಇನ್ನೂರು ರೂಪಾಯಿ, ಎಲ್ ಐ ಸಿ, ಕೆಜಿಐಡಿ ಮತ್ತು ಕೆಜಿಐಡಿ ಲೋನ್ ವಿವರಗಳನ್ನು ನಮೂದಿಸಿ. ನೀವು ಇಎಲ್ ಎನ್‌ಕ್ಯಾಶ್‌ಮೆಂಟ್ ಪಡೆದಿದ್ದರೆ ಆ ತಿಂಗಳನ್ನು ಆಯ್ಕೆ ಮಾಡಿ, ಆಗ ಬೇಸಿಕ್, ಡಿಎ ಮತ್ತು ಹೆಚ್ ಆರ್ ಎ ಅರ್ಧದಂತೆ ಯಾವುದೇ ಕಡಿತವಿಲ್ಲದೆ ಲೆಕ್ಕವಾಗುತ್ತದೆ.',
        narrationEn:
          'Now enter your monthly deductions: NPS 10 percent, EGIS 480 rupees, Professional Tax 200 rupees, LIC, KGID, and KGID Loan. If you took Earned Leave encashment, select that month — Basic, DA, and HRA are automatically split in half with zero deductions.',
        highlightKn: 'NPS 10% • EGIS ₹480 • EL (15 Days, Zero Ded) • FA ÷ 10',
        highlightEn: 'NPS 10% • EGIS ₹480 • EL (15 Days, Zero Ded) • FA ÷ 10',
        targetModule: 'annual_salary',
      },
      {
        id: 'sal_5',
        scene: 'salary_apply_table',
        stepNumber: 5,
        titleKn: 'ಹಂತ 5: "ವೇತನ ಪಟ್ಟಿಗೆ ಅನ್ವಯಿಸಿ" ಬಟನ್ ಒತ್ತಿ ಪೂರ್ಣ ವರ್ಷದ ವೇತನ ಪಡೆಯಿರಿ',
        titleEn: 'Step 5: Click "Apply to Annual Salary Sheet" for Full Year Details',
        captionKn: 'ಹಸಿರು/ನೀಲಿ Apply ಬಟನ್ ಕ್ಲಿಕ್ ಮಾಡಿದ ತಕ್ಷಣ ಮಾರ್ಚ್–ಫೆಬ್ರವರಿ, DA ಬಾಕಿ, EL ಮತ್ತು ಒಟ್ಟು Gross & Net Pay ತಕ್ಷಣ ಸಿದ್ಧವಾಗುತ್ತದೆ.',
        captionEn: 'Tap the Apply button to generate all 16 rows instantly: Mar–Feb, DA-Arr-I, DA-Arr-II, EL Encashment, and bold Gross & Net Pay totals.',
        narrationKn:
          'ಎಲ್ಲಾ ವಿವರಗಳನ್ನು ನಮೂದಿಸಿದ ನಂತರ ಕೆಳಗಿರುವ ವೇತನ ಪಟ್ಟಿಗೆ ಅನ್ವಯಿಸಿ ಎಂಬ ಬಟನ್ ಮೇಲೆ ಕ್ಲಿಕ್ ಮಾಡಿ. ತಕ್ಷಣವೇ ಮಾರ್ಚ್‌ನಿಂದ ಫೆಬ್ರವರಿವರೆಗಿನ ಹನ್ನೆರಡು ತಿಂಗಳ ವೇತನ, ಡಿಎ ಬಾಕಿ ಒಂದು, ಡಿಎ ಬಾಕಿ ಎರಡು, ಇಎಲ್ ಎನ್‌ಕ್ಯಾಶ್‌ಮೆಂಟ್ ಹಾಗೂ ಒಟ್ಟು ಗ್ರಾಸ್ ಮತ್ತು ನೆಟ್ ವೇತನದ ಪೂರ್ಣ ಪಟ್ಟಿ ಸಿದ್ಧವಾಗುತ್ತದೆ.',
        narrationEn:
          'Once all fields are filled, click the Apply to Annual Salary Sheet button. Immediately, all twelve months from March to February, DA Arrears 1 and 2, EL Encashment, and bold Gross Salary and Net Pay totals are calculated in the table below.',
        highlightKn: 'Click "Apply" → Instant 16-Row Annual Salary Table',
        highlightEn: 'Click "Apply" → Instant 16-Row Annual Salary Table',
        targetModule: 'annual_salary',
      },
      {
        id: 'sal_6',
        scene: 'salary_save_pdf',
        stepNumber: 6,
        titleKn: 'ಹಂತ 6: ಮಾಹಿತಿ ಉಳಿಸಿ ಮತ್ತು A4 ಲ್ಯಾಂಡ್‌ಸ್ಕೇಪ್ PDF ಡೌನ್‌ಲೋಡ್ ಮಾಡಿ',
        titleEn: 'Step 6: Save Employee Data & Download A4 Landscape PDF',
        captionKn: '"ಎಲ್ಲಾ ಮಾಹಿತಿ ಉಳಿಸಿ" ಒತ್ತಿ KGID ಸಂಖ್ಯೆಗೆ ಸೇವ್ ಮಾಡಿ. ನಂತರ A4 Landscape PDF ಡೌನ್‌ಲೋಡ್ ಮಾಡಿ ಅಥವಾ ಮುಂದಿನ ವರದಿಗೆ ಹೋಗಿ.',
        captionEn: 'Tap Save All Employee Data to store under your KGID No., then download your crisp single-page A4 Landscape Salary Sheet PDF.',
        narrationKn:
          'ಕೊನೆಯದಾಗಿ ಎಲ್ಲಾ ಮಾಹಿತಿ ಉಳಿಸಿ ಬಟನ್ ಒತ್ತಿದರೆ ನಿಮ್ಮ ಎಲ್ಲಾ ವಿವರಗಳು ಕೆಜಿಐಡಿ ಸಂಖ್ಯೆಗೆ ಶಾಶ್ವತವಾಗಿ ಸೇವ್ ಆಗುತ್ತವೆ. ನಂತರ ಡೌನ್‌ಲೋಡ್ ಪಿಡಿಎಫ್ ಒತ್ತಿ ಒಂದೇ ಎ ಫೋರ್ ಲ್ಯಾಂಡ್‌ಸ್ಕೇಪ್ ಪುಟದಲ್ಲಿ ವಾರ್ಷಿಕ ವೇತನ ಪಟ್ಟಿಯನ್ನು ಪಡೆಯಬಹುದು.',
        narrationEn:
          'Finally, tap Save All Employee Data so your record is permanently stored under your KGID number. Then click Download PDF to save your clean single-page A4 Landscape Annual Salary Statement.',
        highlightKn: 'Save by KGID No. • Single-Page A4 Landscape PDF',
        highlightEn: 'Save by KGID No. • Single-Page A4 Landscape PDF',
        targetModule: 'annual_salary',
      },
    ],
  },
  {
    id: 'form16_guide',
    badgeKn: 'ವಿಡಿಯೋ 2 • ಫಾರಂ ನಂ. 16 & ಸಂಯೋಜಿತ PDF',
    badgeEn: 'Video 2 • Form No. 16 & Combined PDF',
    titleKn: 'ಫಾರಂ ನಂ. 16 ತುಂಬುವುದು, PDF ಡೌನ್‌ಲೋಡ್ ಮತ್ತು ವೇತನ ಪಟ್ಟಿ + ಫಾರಂ 16 ಒಂದೇ PDF ನಲ್ಲಿ ಪಡೆಯುವುದು',
    titleEn: 'How to Fill Form No. 16, Download PDF & Get Both Salary Slip + Form 16 in One PDF',
    subtitleKn: 'ತಾಲೂಕು DDO/PIN ಆಟೋ-ಫಿಲ್, ಹೊಸ/ಹಳೆಯ ತೆರಿಗೆ ಆಯ್ಕೆ, 2-ಪುಟದ Form 16 ಮತ್ತು 3-ಪುಟದ ಏಕ PDF',
    subtitleEn: 'Taluk DDO/PIN auto-fill, Old vs New Regime, 2-page Form 16 PDF & 3-page Combined Single PDF',
    durationLabelKn: '6 ಹಂತಗಳು • ಕನ್ನಡ & English ಧ್ವನಿ',
    durationLabelEn: '6 Animated Slides • Kannada & English Voice',
    slides: [
      {
        id: 'f16_1',
        scene: 'form16_autolink',
        stepNumber: 1,
        titleKn: 'ಹಂತ 1: ಫಾರಂ ನಂ. 16 ತೆರೆಯಿರಿ — ವೇತನ ವಿವರಗಳು ಸ್ವಯಂಚಾಲಿತವಾಗಿ ಬರುತ್ತವೆ',
        titleEn: 'Step 1: Open Form No. 16 — Salary Figures Auto-Link',
        captionKn: 'ಡ್ಯಾಶ್‌ಬೋರ್ಡ್ ಅಥವಾ ವೇತನ ಪಟ್ಟಿಯ ಕೆಳಭಾಗದಿಂದ "ಫಾರಂ ನಂ. 16" ತೆರೆಯಿರಿ. ಗ್ರಾಸ್ ವೇತನ, NPS, LIC, KGID, PT ಮತ್ತು TDS ತಾನಾಗಿಯೇ ಬರುತ್ತದೆ.',
        captionEn: 'Open Form No. 16 from the Dashboard banner. Gross Salary, NPS, LIC, KGID, PT, and quarterly TDS link automatically.',
        narrationKn:
          'ಈಗ ಫಾರಂ ನಂಬರ್ ಹದಿನಾರು ತಯಾರಿಸುವ ವಿಧಾನ ನೋಡೋಣ. ಡ್ಯಾಶ್‌ಬೋರ್ಡ್ ಬ್ಯಾನರ್‌ನಲ್ಲಿರುವ ಫಾರಂ ನಂಬರ್ ಹದಿನಾರು ಬಟನ್ ಒತ್ತಿ. ನಿಮ್ಮ ವಾರ್ಷಿಕ ವೇತನ ಪಟ್ಟಿಯಿಂದ ಗ್ರಾಸ್ ವೇತನ, ಎನ್ ಪಿ ಎಸ್, ಎಲ್ ಐ ಸಿ, ಕೆಜಿಐಡಿ, ಪಿಟಿ ಮತ್ತು ಕಡಿತವಾದ ಆದಾಯ ತೆರಿಗೆ ಸ್ವಯಂಚಾಲಿತವಾಗಿ ಇಲ್ಲಿಗೆ ಬಂದಿರುತ್ತದೆ.',
        narrationEn:
          'Now let us see how to prepare Form Number 16. Click the Form Number 16 button right on the Dashboard banner. Your Annual Gross Salary, NPS, LIC, KGID, Professional Tax, and deducted Income Tax are automatically linked from your Salary Sheet.',
        highlightKn: 'Zero Re-Typing • Auto-Linked from Salary Sheet',
        highlightEn: 'Zero Re-Typing • Auto-Linked from Salary Sheet',
        targetModule: 'form_16',
      },
      {
        id: 'f16_2',
        scene: 'form16_taluk_ddo',
        stepNumber: 2,
        titleKn: 'ಹಂತ 2: ತಾಲೂಕು ಆಯ್ಕೆ ಮಾಡಿ — DDO ವಿಳಾಸ ಮತ್ತು PIN ಕೋಡ್ ಆಟೋ-ಫಿಲ್',
        titleEn: 'Step 2: Select Taluk to Auto-Fill DDO Address, PIN & TAN',
        captionKn: 'ನಿಮ್ಮ ತಾಲೂಕನ್ನು ಆಯ್ಕೆ ಮಾಡಿದ ತಕ್ಷಣ BEO / DDO ಕಚೇರಿ ಹೆಸರು, ವಿಳಾಸ ಮತ್ತು PIN ಭರ್ತಿಯಾಗುತ್ತದೆ. TAN ಮತ್ತು DDO ಅಧಿಕಾರಿ ಹೆಸರು ಹಾಕಿ.',
        captionEn: 'Select your Taluk from the dropdown to auto-fill BEO / DDO office name, address, and PIN code. Then enter TAN and DDO Officer details.',
        narrationKn:
          'ಮೊದಲ ವಿಭಾಗದಲ್ಲಿ ನಿಮ್ಮ ತಾಲೂಕನ್ನು ಆಯ್ಕೆ ಮಾಡಿ. ತಕ್ಷಣವೇ ನಿಮ್ಮ ತಾಲೂಕಿನ ಬಿಇಒ ಅಥವಾ ಡಿಡಿಒ ಕಚೇರಿಯ ಹೆಸರು, ಸಂಪೂರ್ಣ ವಿಳಾಸ, ಪಿನ್ ಕೋಡ್ ಮತ್ತು ಸ್ಥಳ ಸ್ವಯಂಚಾಲಿತವಾಗಿ ಭರ್ತಿಯಾಗುತ್ತದೆ. ನಂತರ ಡಿಡಕ್ಟರ್ ಟ್ಯಾನ್ ಸಂಖ್ಯೆ ಮತ್ತು ಡಿಡಿಒ ಅಧಿಕಾರಿಯ ಹೆಸರನ್ನು ನಮೂದಿಸಿ.',
        narrationEn:
          'In the employer section, simply select your taluk from the dropdown. Your BEO or DDO office name, full address, PIN code, and place fill automatically. Then enter the deductor TAN number and the DDO officer name.',
        highlightKn: 'Taluk Select → Auto DDO Name, Address & PIN Code',
        highlightEn: 'Taluk Select → Auto DDO Name, Address & PIN Code',
        targetModule: 'form_16',
      },
      {
        id: 'f16_3',
        scene: 'form16_regime_deductions',
        stepNumber: 3,
        titleKn: 'ಹಂತ 3: ಹೊಸ ಅಥವಾ ಹಳೆಯ ತೆರಿಗೆ ಪದ್ಧತಿ ಆಯ್ಕೆ ಮಾಡಿ',
        titleEn: 'Step 3: Choose New or Old Tax Regime & Extra Deductions',
        captionKn: 'ಹೊಸ (New u/s 115BAC) ಅಥವಾ ಹಳೆಯ (Old) ಪದ್ಧತಿಯನ್ನು ಆಯ್ಕೆ ಮಾಡಿ. ಅಗತ್ಯವಿದ್ದರೆ 80D, 80G ಅಥವಾ ಗೃಹಸಾಲ ಬಡ್ಡಿ ಸೇರಿಸಿ.',
        captionEn: 'Select New Regime (u/s 115BAC) or Old Regime. Add optional Chapter VI-A deductions like 80D, 80G, or Home Loan Interest if under Old Regime.',
        narrationKn:
          'ಮುಂದೆ ನಿಮಗೆ ಸೂಕ್ತವಾದ ಹೊಸ ತೆರಿಗೆ ಪದ್ಧತಿ ಅಥವಾ ಹಳೆಯ ತೆರಿಗೆ ಪದ್ಧತಿಯನ್ನು ಆಯ್ಕೆ ಮಾಡಿ. ಹಳೆಯ ಪದ್ಧತಿ ಆಯ್ಕೆ ಮಾಡಿದರೆ ಅಗತ್ಯವಿದ್ದರೆ ಎಂಬತ್ತು ಡಿ, ಎಂಬತ್ತು ಜಿ ಅಥವಾ ಗೃಹ ಸಾಲದ ಬಡ್ಡಿಯನ್ನು ಸೇರಿಸಬಹುದು. ಕೆಳಭಾಗದ ವೆರಿಫಿಕೇಶನ್‌ನಲ್ಲಿ ನಿಮ್ಮ ಆಯ್ಕೆಯ ಪದ್ಧತಿಯ ತೆರಿಗೆ ಅಂಕಿ ಮತ್ತು ಅಕ್ಷರಗಳಲ್ಲಿ ತಾನಾಗಿಯೇ ಬರುತ್ತದೆ.',
        narrationEn:
          'Next, choose either the New Tax Regime or Old Tax Regime. If you choose the Old Regime, you can enter optional deductions like Section 80D medical insurance or Home Loan interest. The verification section automatically updates the tax amount in both numbers and words.',
        highlightKn: 'Old / New Regime • Auto Tax in Figures & Words',
        highlightEn: 'Old / New Regime • Auto Tax in Figures & Words',
        targetModule: 'form_16',
      },
      {
        id: 'f16_4',
        scene: 'form16_verify_download',
        stepNumber: 4,
        titleKn: 'ಹಂತ 4: ಫಾರಂ ನಂ. 16 ಪರಿಶೀಲಿಸಿ ಮತ್ತು 2-ಪುಟದ PDF ಡೌನ್‌ಲೋಡ್ ಮಾಡಿ',
        titleEn: 'Step 4: Review Form No. 16 & Download 2-Page A4 PDF',
        captionKn: 'ಬೋಲ್ಡ್ KGID/ನೌಕರರ ವಿವರಗಳು ಮತ್ತು ಎರಡು ಸಾಲಿನ Place & Date ಪರಿಶೀಲಿಸಿ "Download Form No. 16 PDF" ಬಟನ್ ಒತ್ತಿ.',
        captionEn: 'Verify bold KGID and employee details plus stacked Place and Date, then tap Download Form No. 16 PDF for an exact 2-page A4 file.',
        narrationKn:
          'ಈಗ ಕೆಳಗಿರುವ ಫಾರಂ ನಂಬರ್ ಹದಿನಾರರ ಪ್ರಿವ್ಯೂ ಪರಿಶೀಲಿಸಿ. ನಿಮ್ಮ ಕೆಜಿಐಡಿ ಸಂಖ್ಯೆ, ಹೆಸರು, ಪ್ಯಾನ್ ಮತ್ತು ಎಲ್ಲಾ ವಿವರಗಳು ಬೋಲ್ಡ್ ಅಕ್ಷರಗಳಲ್ಲಿ ಸ್ಪಷ್ಟವಾಗಿ ಕಾಣಿಸುತ್ತವೆ. ನಂತರ ಡೌನ್‌ಲೋಡ್ ಫಾರಂ ನಂಬರ್ ಹದಿನಾರು ಪಿಡಿಎಫ್ ಬಟನ್ ಒತ್ತಿದರೆ ಸರಿಯಾಗಿ ಎರಡು ಎ ಫೋರ್ ಪುಟಗಳಲ್ಲಿ ಪಿಡಿಎಫ್ ಡೌನ್‌ಲೋಡ್ ಆಗುತ್ತದೆ.',
        narrationEn:
          'Now preview your Form Number 16 below. Your KGID number, employee name, PAN, and all key details appear in bold letters with Place and Date stacked neatly. Tap Download Form Number 16 PDF to get a crisp two-page A4 PDF ready for printing.',
        highlightKn: 'Exact 2-Page A4 Portrait PDF • 1cm Margins',
        highlightEn: 'Exact 2-Page A4 Portrait PDF • 1cm Margins',
        targetModule: 'form_16',
      },
      {
        id: 'f16_5',
        scene: 'combined_single_pdf',
        stepNumber: 5,
        titleKn: 'ಹಂತ 5: ವೇತನ ಪಟ್ಟಿ + ಫಾರಂ ನಂ. 16 ಎರಡನ್ನೂ ಒಂದೇ PDF ನಲ್ಲಿ ಡೌನ್‌ಲೋಡ್ ಮಾಡಿ',
        titleEn: 'Step 5: Download BOTH Salary Slip & Form No. 16 in One Single PDF',
        captionKn: 'ಡ್ಯಾಶ್‌ಬೋರ್ಡ್‌ಗೆ ಹೋಗಿ ಕಿತ್ತಳೆ ಬಣ್ಣದ "ವೇತನ ಪಟ್ಟಿ + ಫಾರಂ 16 — ಒಂದೇ PDF ಡೌನ್‌ಲೋಡ್" ಬಟನ್ ಒತ್ತಿ — 3 ಪುಟಗಳ ಏಕ PDF ಸಿಗುತ್ತದೆ!',
        captionEn: 'Go to Dashboard and tap the orange "Download Salary Sheet + Form 16 (1 PDF)" button to get one combined 3-page PDF file!',
        narrationKn:
          'ಇನ್ನು ವಾರ್ಷಿಕ ವೇತನ ಪಟ್ಟಿ ಮತ್ತು ಫಾರಂ ನಂಬರ್ ಹದಿನಾರು ಎರಡನ್ನೂ ಒಂದೇ ಪಿಡಿಎಫ್ ಫೈಲ್‌ನಲ್ಲಿ ಪಡೆಯಲು ಡ್ಯಾಶ್‌ಬೋರ್ಡ್‌ಗೆ ಹೋಗಿ. ಅಲ್ಲಿ ಕಿತ್ತಳೆ ಬಣ್ಣದ ವೇತನ ಪಟ್ಟಿ ಪ್ಲಸ್ ಫಾರಂ ಹದಿನಾರು ಒಂದೇ ಪಿಡಿಎಫ್ ಡೌನ್‌ಲೋಡ್ ಬಟನ್ ಮೇಲೆ ಕ್ಲಿಕ್ ಮಾಡಿ. ಮೊದಲ ಪುಟದಲ್ಲಿ ಎ ಫೋರ್ ಲ್ಯಾಂಡ್‌ಸ್ಕೇಪ್ ವೇತನ ಪಟ್ಟಿ, ಎರಡನೇ ಮತ್ತು ಮೂರನೇ ಪುಟದಲ್ಲಿ ಫಾರಂ ನಂಬರ್ ಹದಿನಾರು ಸೇರಿ ಒಂದೇ ಫೈಲ್ ಡೌನ್‌ಲೋಡ್ ಆಗುತ್ತದೆ.',
        narrationEn:
          'To download both your Annual Salary Slip and Form Number 16 together in one single PDF file, return to the Dashboard. Click the orange button labelled Download Salary Sheet plus Form 16 in 1 PDF. Page one contains your A4 Landscape Annual Salary Sheet, and pages two and three contain your complete Form Number 16 in one single file.',
        highlightKn: 'Page 1: Salary Sheet (Landscape) + Pages 2–3: Form 16 (Portrait)',
        highlightEn: 'Page 1: Salary Sheet (Landscape) + Pages 2–3: Form 16 (Portrait)',
        targetModule: 'dashboard',
      },
      {
        id: 'f16_6',
        scene: 'save_share_finish',
        stepNumber: 6,
        titleKn: 'ಹಂತ 6: KGID ಸಂಖ್ಯೆಗೆ ಸೇವ್ ಮಾಡಿ — ಯಾವಾಗ ಬೇಕಾದರೂ ಮತ್ತೆ ಬಳಸಿ',
        titleEn: 'Step 6: Save All Data to KGID & Share Anytime',
        captionKn: '"ಎಲ್ಲಾ ಮಾಹಿತಿ ಉಳಿಸಿ" ಒತ್ತಿದರೆ ನಿಮ್ಮ ಡೇಟಾ ಸುರಕ್ಷಿತವಾಗಿ ಸೇವ್ ಆಗುತ್ತದೆ. ಮುಂದಿನ ಬಾರಿ KGID ಲಾಗಿನ್ ಆದ ತಕ್ಷಣ ಎಲ್ಲಾ ವಿವರ ಸಿದ್ಧವಿರುತ್ತದೆ!',
        captionEn: 'Tap Save All Employee Data so everything stays saved under your KGID number. Next time you log in, all your data loads automatically!',
        narrationKn:
          'ಕೊನೆಯದಾಗಿ ಎಲ್ಲಾ ಮಾಹಿತಿ ಉಳಿಸಿ ಬಟನ್ ಒತ್ತಲು ಮರೆಯಬೇಡಿ. ಇದರಿಂದ ನಿಮ್ಮ ವೇತನ ಪಟ್ಟಿ ಮತ್ತು ಫಾರಂ ಹದಿನಾರು ವಿವರಗಳು ನಿಮ್ಮ ಕೆಜಿಐಡಿ ಸಂಖ್ಯೆಗೆ ಶಾಶ್ವತವಾಗಿ ಉಳಿಯುತ್ತವೆ. ಯಾವುದೇ ಸಂದೇಹವಿದ್ದರೆ ಈ ಎಐ ಸಹಾಯಕನಲ್ಲಿ ಯಾವಾಗ ಬೇಕಾದರೂ ಪ್ರಶ್ನೆ ಕೇಳಬಹುದು. ಧನ್ಯವಾದಗಳು!',
        narrationEn:
          'Finally, remember to tap Save All Employee Data so both your Salary Sheet and Form 16 details stay permanently saved under your KGID number. Whenever you have any question about using this app, just open this AI Help button anytime. Thank you!',
        highlightKn: 'Saved Safely by KGID No. • Ready Anytime',
        highlightEn: 'Saved Safely by KGID No. • Ready Anytime',
        targetModule: 'dashboard',
      },
    ],
  },
];

export interface QuickHelpPrompt {
  id: string;
  labelKn: string;
  labelEn: string;
  questionKn: string;
  questionEn: string;
}

export const QUICK_HELP_PROMPTS: QuickHelpPrompt[] = [
  {
    id: 'q_salary',
    labelKn: 'ವೇತನ ಪಟ್ಟಿ ಹೇಗೆ ತುಂಬುವುದು?',
    labelEn: 'How to fill Salary Sheet?',
    questionKn: 'ವಾರ್ಷಿಕ ವೇತನ ಪಟ್ಟಿಯಲ್ಲಿ ಮೂಲ ವೇತನ, ಬಡ್ತಿ, DA ಮತ್ತು ಕಡಿತಗಳನ್ನು ಹೇಗೆ ತುಂಬಿ Apply ಮಾಡಬೇಕು?',
    questionEn: 'How do I fill Basic Pay, Increment, DA, and deductions and apply them to the Annual Salary Sheet?',
  },
  {
    id: 'q_form16',
    labelKn: 'ಫಾರಂ 16 PDF ಹೇಗೆ ಡೌನ್‌ಲೋಡ್ ಮಾಡುವುದು?',
    labelEn: 'How to download Form 16 PDF?',
    questionKn: 'ಫಾರಂ ನಂ. 16 ನಲ್ಲಿ ಯಾವ ವಿವರಗಳನ್ನು ತುಂಬಬೇಕು ಮತ್ತು 2 ಪುಟದ PDF ಹೇಗೆ ಡೌನ್‌ಲೋಡ್ ಮಾಡುವುದು?',
    questionEn: 'Which fields should I fill in Form No. 16 and how do I download the 2-page PDF?',
  },
  {
    id: 'q_combined',
    labelKn: 'ವೇತನ ಪಟ್ಟಿ + ಫಾರಂ 16 ಒಂದೇ PDF?',
    labelEn: 'Both Salary Slip + Form 16 in 1 PDF?',
    questionKn: 'ವಾರ್ಷಿಕ ವೇತನ ಪಟ್ಟಿ ಮತ್ತು ಫಾರಂ ನಂ. 16 ಎರಡನ್ನೂ ಒಂದೇ PDF ಫೈಲ್‌ನಲ್ಲಿ ಹೇಗೆ ಡೌನ್‌ಲೋಡ್ ಮಾಡುವುದು?',
    questionEn: 'How can I download both the Annual Salary Sheet and Form No. 16 together in one single PDF file?',
  },
  {
    id: 'q_7thpay',
    labelKn: '7ನೇ ವೇತನ ಇಂಕ್ರಿಮೆಂಟ್ & DA ಬಾಕಿ?',
    labelEn: '7th Pay Increment & DA Arrears?',
    questionKn: '7ನೇ ವೇತನ ಆಯೋಗದ ಇಂಕ್ರಿಮೆಂಟ್ ಮತ್ತು DA ಬಾಕಿ (DA-Arr-I & II) ಹೇಗೆ ಲೆಕ್ಕವಾಗುತ್ತದೆ?',
    questionEn: 'How does automatic 7th Pay increment and DA Arrears (DA-Arr-I & II) calculation work?',
  },
  {
    id: 'q_regime',
    labelKn: 'ಹಳೆಯ vs ಹೊಸ ತೆರಿಗೆ ಪದ್ಧತಿ?',
    labelEn: 'Old vs New Tax Regime?',
    questionKn: 'FY 2026-27 ರಲ್ಲಿ ಹಳೆಯ ಮತ್ತು ಹೊಸ ತೆರಿಗೆ ಪದ್ಧತಿಯಲ್ಲಿ ಯಾವುದು ಉತ್ತಮ ಮತ್ತು 87A ರಿಯಾಯಿತಿ ಎಷ್ಟು?',
    questionEn: 'Which is better between Old and New Tax Regime in FY 2026-27 and what is the 87A rebate limit?',
  },
  {
    id: 'q_el_transfer',
    labelKn: 'EL ಎನ್‌ಕ್ಯಾಶ್‌ಮೆಂಟ್ & ವರ್ಗಾವಣೆ?',
    labelEn: 'EL Encashment & Transfer Zone?',
    questionKn: 'EL ಎನ್‌ಕ್ಯಾಶ್‌ಮೆಂಟ್ ಮತ್ತು ಮಧ್ಯ-ವರ್ಷದ ವರ್ಗಾವಣೆ (HRA Zone ಬದಲಾವಣೆ) ಹೇಗೆ ನಮೂದಿಸುವುದು?',
    questionEn: 'How do I enter EL Encashment and a mid-year Transfer HRA zone change?',
  },
];

interface OfflineKnowledgeEntry {
  keywords: string[];
  answerKn: string;
  answerEn: string;
  recommendedVideo?: TutorialVideoId;
  recommendedModule?: ModuleId;
}

const OFFLINE_KNOWLEDGE_BASE: OfflineKnowledgeEntry[] = [
  {
    keywords: ['one pdf', 'single pdf', 'combined', 'both', 'ಒಂದೇ pdf', 'ಒಂದೇ ಪಿಡಿಎಫ್', 'ಎರಡನ್ನೂ', '3 page', '3-page'],
    answerKn:
      'ವಾರ್ಷಿಕ ವೇತನ ಪಟ್ಟಿ ಮತ್ತು ಫಾರಂ ನಂ. 16 ಎರಡನ್ನೂ ಒಂದೇ PDF ನಲ್ಲಿ ಡೌನ್‌ಲೋಡ್ ಮಾಡಲು:\n1. ಮೊದಲಿಗೆ ವೇತನ ಪಟ್ಟಿ ಮತ್ತು ಫಾರಂ ನಂ. 16 ವಿವರಗಳನ್ನು ತುಂಬಿ ಸೇವ್ ಮಾಡಿ.\n2. ಡ್ಯಾಶ್‌ಬೋರ್ಡ್ (Home) ಪುಟಕ್ಕೆ ಹೋಗಿ.\n3. ಕಿತ್ತಳೆ ಬಣ್ಣದ "ವೇತನ ಪಟ್ಟಿ + ಫಾರಂ 16 — ಒಂದೇ PDF ಡೌನ್‌ಲೋಡ್" ಬಟನ್ ಕ್ಲಿಕ್ ಮಾಡಿ.\n4. ಪುಟ 1 (A4 Landscape ವೇತನ ಪಟ್ಟಿ) ಮತ್ತು ಪುಟ 2–3 (A4 Portrait ಫಾರಂ 16) ಒಂದೇ 3-ಪುಟದ PDF ಆಗಿ ಡೌನ್‌ಲೋಡ್ ಆಗುತ್ತದೆ!',
    answerEn:
      'To download BOTH Annual Salary Sheet and Form No. 16 in one single PDF file:\n1. First fill and apply your Annual Salary Sheet and complete your DDO/Taluk details in Form No. 16.\n2. Open the Dashboard (Home page).\n3. Click the orange "Download Salary Sheet + Form 16 (1 PDF)" button.\n4. You will get one 3-page PDF: Page 1 is your A4 Landscape Annual Salary Sheet, and Pages 2–3 are your A4 Portrait Form No. 16.',
    recommendedVideo: 'form16_guide',
    recommendedModule: 'dashboard',
  },
  {
    keywords: ['form 16', 'form no 16', 'form16', 'ಫಾರಂ 16', 'ಫಾರಂ ನಂ', 'ddo', 'tan', 'taluk', 'ತಾಲೂಕು', 'verification'],
    answerKn:
      'ಫಾರಂ ನಂ. 16 ತುಂಬಿ PDF ಡೌನ್‌ಲೋಡ್ ಮಾಡುವ ವಿಧಾನ:\n1. ಡ್ಯಾಶ್‌ಬೋರ್ಡ್‌ನಿಂದ "ಫಾರಂ ನಂ. 16" ತೆರೆಯಿರಿ (ನಿಮ್ಮ ವೇತನ, NPS, LIC, KGID, PT ಮತ್ತು TDS ತಾನಾಗಿಯೇ ಬರುತ್ತವೆ).\n2. ನಿಮ್ಮ ತಾಲೂಕನ್ನು ಆಯ್ಕೆ ಮಾಡಿ — BEO / DDO ಕಚೇರಿ ಹೆಸರು, ವಿಳಾಸ, PIN ಕೋಡ್ ಮತ್ತು ಸ್ಥಳ ಆಟೋ-ಫಿಲ್ ಆಗುತ್ತದೆ.\n3. Deductor TAN, DDO ಅಧಿಕಾರಿಯ ಹೆಸರು ಮತ್ತು ತಂದೆ ಹೆಸರು ನಮೂದಿಸಿ.\n4. ಹೊಸ (New) ಅಥವಾ ಹಳೆಯ (Old) ತೆರಿಗೆ ಪದ್ಧತಿ ಆಯ್ಕೆ ಮಾಡಿ.\n5. "Download Form No. 16 PDF" ಒತ್ತಿ 2 ಪುಟಗಳ A4 PDF ಪಡೆಯಿರಿ.',
    answerEn:
      'How to fill & download Form No. 16 PDF:\n1. Open "Form No. 16" from the Dashboard banner — Gross Salary, NPS, LIC, KGID, PT, and TDS auto-link from your Salary Sheet.\n2. Select your Belagavi Taluk to auto-fill DDO/BEO Office Name, Address, PIN Code, and Place.\n3. Fill in Deductor TAN and DDO Officer details.\n4. Choose New or Old Tax Regime (Verification tax updates automatically in figures & words).\n5. Click "Download Form No. 16 PDF" for a clean 2-page A4 Portrait PDF.',
    recommendedVideo: 'form16_guide',
    recommendedModule: 'form_16',
  },
  {
    keywords: ['7th pay', 'increment', 'basic', '7ನೇ ವೇತನ', 'ಇಂಕ್ರಿಮೆಂಟ್', 'ಬಡ್ತಿ', 'ಮೂಲ ವೇತನ', 'chart'],
    answerKn:
      'ಕರ್ನಾಟಕ 7ನೇ ವೇತನ ಆಯೋಗದ (G.O. FD 21 SRP 2024) ಎಲ್ಲಾ 92 ಹಂತಗಳನ್ನು (₹27,000 – ₹2,41,200) ಅಳವಡಿಸಲಾಗಿದೆ:\n1. ವೇತನ ಪಟ್ಟಿಯಲ್ಲಿ ನಿಮ್ಮ ಮಾರ್ಚ್ ಮೂಲ ವೇತನ ನಮೂದಿಸಿದ ತಕ್ಷಣ ನಿಖರ ಇಂಕ್ರಿಮೆಂಟ್ ಮೊತ್ತ ಸ್ವಯಂಚಾಲಿತವಾಗಿ ಭರ್ತಿಯಾಗುತ್ತದೆ (ಉದಾ: ₹54,175 → +₹1,375, ₹58,300 → +₹1,500, ₹64,300 → +₹1,650).\n2. "7ನೇ ವೇತನ ಬಡ್ತಿ ಚಾರ್ಟ್ ನೋಡಿ (92 ಹಂತಗಳು)" ಕ್ಲಿಕ್ ಮಾಡಿ ನೇರವಾಗಿ ನಿಮ್ಮ ಹಂತವನ್ನು ಆಯ್ಕೆ ಮಾಡಬಹುದು.\n3. ಬಡ್ತಿ ತಿಂಗಳು ಆಯ್ಕೆ ಮಾಡಿ "ವೇತನ ಪಟ್ಟಿಗೆ ಅನ್ವಯಿಸಿ" ಒತ್ತಿ.',
    answerEn:
      'All 92 official Karnataka 7th Pay Commission stages (G.O. FD 21 SRP 2024, ₹27,000 to ₹2,41,200) are built in:\n1. Enter your March Starting Basic Pay and the exact official increment fills automatically (including slab step-ups like ₹29,600 → +₹725, ₹58,300 → +₹1,500, ₹64,300 → +₹1,650).\n2. You can also click "View 7th Pay Chart (92 Stages)" and tap your stage directly.\n3. Pick your Increment Month and click "Apply to Annual Salary Sheet".',
    recommendedVideo: 'salary_guide',
    recommendedModule: 'annual_salary',
  },
  {
    keywords: ['da', 'arrear', 'ಡಿಎ', 'ತುಟ್ಟಿಭತ್ಯೆ', 'ಬಾಕಿ', '14.25', '15.75', '18'],
    answerKn:
      'DA ಮತ್ತು DA ಬಾಕಿ (DA-Arr-I & II) ಲೆಕ್ಕಾಚಾರ:\n1. ಪ್ರಸ್ತುತ ಆರ್ಥಿಕ ವರ್ಷಕ್ಕೆ ಆರಂಭಿಕ DA 14.25%, ಜನವರಿ DA-1 (+1.5% → 15.75%) ಮತ್ತು ಜೂನ್ DA-2 (+2.25% → 18%) ಡೀಫಾಲ್ಟ್ ಆಗಿ ಸೇವ್ ಆಗಿರುತ್ತವೆ.\n2. ನಿಮ್ಮ ತಾಲೂಕಿನಲ್ಲಿ DA ಜಾರಿಯಾದ ತಿಂಗಳನ್ನು (Implemented Month) ಆಯ್ಕೆ ಮಾಡಿ.\n3. ಘೋಷಣೆ ತಿಂಗಳಿನಿಂದ ಜಾರಿಯಾದ ತಿಂಗಳ ಹಿಂದಿನ ತಿಂಗಳವರೆಗಿನ ಬಾಕಿ ಮೊತ್ತ ಮತ್ತು ಅದರ 10% NPS ತಾನಾಗಿಯೇ DA-Arr-I ಮತ್ತು DA-Arr-II ಸಾಲುಗಳಲ್ಲಿ ಲೆಕ್ಕವಾಗುತ್ತದೆ.',
    answerEn:
      'How DA & DA Arrears work:\n1. Starting DA (14.25%), DA-1 (+1.5% from Jan → 15.75%), and DA-2 (+2.25% from Jun → 18%) are pre-saved for the current financial year.\n2. Choose your Taluk\'s DA-1 and DA-2 Implemented Months.\n3. The app automatically computes arrears for all gap months (respecting mid-year Basic Pay increments!) plus 10% NPS in the DA-Arr-I and DA-Arr-II rows.',
    recommendedVideo: 'salary_guide',
    recommendedModule: 'annual_salary',
  },
  {
    keywords: ['el', 'encash', 'transfer', 'hra', 'zone', 'ಇಎಲ್', 'ವರ್ಗಾವಣೆ', 'ಹೆಚ್ ಆರ್ ಎ', 'fa', 'festival', 'ಹಬ್ಬದ'],
    answerKn:
      'EL ಎನ್‌ಕ್ಯಾಶ್‌ಮೆಂಟ್, ವರ್ಗಾವಣೆ ಮತ್ತು ಹಬ್ಬದ ಮುಂಗಡ:\n• EL ಎನ್‌ಕ್ಯಾಶ್‌ಮೆಂಟ್: EL ಪಡೆದ ತಿಂಗಳನ್ನು ಆಯ್ಕೆ ಮಾಡಿ (ಡೀಫಾಲ್ಟ್ 15 ದಿನ). Basic, DA ಮತ್ತು HRA ಕಾಲಂಗಳಲ್ಲಿ ಅರ್ಧದಂತೆ (÷30×15) ಯಾವುದೇ ಕಡಿತವಿಲ್ಲದೆ ಸೇರುತ್ತದೆ.\n• ವರ್ಗಾವಣೆ (HRA Zone): "ಮಧ್ಯ-ವರ್ಷದ ವರ್ಗಾವಣೆ" ಆನ್ ಮಾಡಿ ವರ್ಗಾವಣೆ ತಿಂಗಳು ಮತ್ತು ಹೊಸ HRA% (7.5%/15%/20%) ಆಯ್ಕೆ ಮಾಡಿ.\n• ಹಬ್ಬದ ಮುಂಗಡ (FA): ಮೊತ್ತ ಮತ್ತು ಕಡಿತ ಆರಂಭದ ತಿಂಗಳು (ಹಿಂದಿನ ವರ್ಷದ್ದೂ ಸೇರಿದಂತೆ) ಆಯ್ಕೆ ಮಾಡಿ — 10 ಕಂತುಗಳಲ್ಲಿ ತೋರಿಸುತ್ತದೆ ಮತ್ತು Total Deductions ನಲ್ಲಿ ಸೇರಿಸುವುದಿಲ್ಲ.',
    answerEn:
      'EL Encashment, Transfer & Festival Advance:\n• EL Encashment: Pick the month taken (15 days default). Basic, DA & HRA are calculated component-wise (÷30×15 = half each) with strictly ZERO deductions.\n• Transfer HRA Zone Change: Enable "Mid-Year Transfer", select Transfer Month and new HRA % (7.5% / 15% / 20%).\n• Festival Advance: Enter amount & recovery start month (including previous year months) — shows 10 installments (March onward in table + remaining count) without adding to Total Deductions.',
    recommendedVideo: 'salary_guide',
    recommendedModule: 'annual_salary',
  },
  {
    keywords: ['tax', 'old', 'new', 'regime', 'slab', '87a', 'rebate', 'ತೆರಿಗೆ', 'ಹಳೆಯ', 'ಹೊಸ', 'ಸ್ಲ್ಯಾಬ್', '80c'],
    answerKn:
      'ಹಳೆಯ vs ಹೊಸ ತೆರಿಗೆ ಪದ್ಧತಿ (FY 2026-27 / AY 2027-28):\n• ಹೊಸ ಪದ್ಧತಿ (New u/s 115BAC): ₹75,000 Standard Deduction + ₹12,00,000 ತೆರಿಗೆಗೆ ಒಳಪಡುವ ಆದಾಯದವರೆಗೆ (ಅಂದರೆ ₹12,75,000 ವಾರ್ಷಿಕ ಗ್ರಾಸ್ ವೇತನದವರೆಗೆ) Sec 87A ಅಡಿಯಲ್ಲಿ ₹0 ತೆರಿಗೆ!\n• ಹಳೆಯ ಪದ್ಧತಿ (Old): ₹50,000 Standard Deduction + PT ₹2,400 + 80C/80CCE (₹1.5 ಲಕ್ಷದವರೆಗೆ) + 80CCD(1B) (₹50,000) + 80D + ಗೃಹಸಾಲ ಬಡ್ಡಿ.\n• ಡ್ಯಾಶ್‌ಬೋರ್ಡ್‌ನಲ್ಲಿರುವ ಬಾರ್ ಗ್ರಾಫ್ ಮತ್ತು "ಆದಾಯ ತೆರಿಗೆ" ಪುಟದಲ್ಲಿ ಎರಡೂ ಪದ್ಧತಿಗಳ ನೇರ ಹೋಲಿಕೆ ನೋಡಬಹುದು.',
    answerEn:
      'Old vs New Tax Regime (FY 2026-27 / AY 2027-28):\n• New Regime (u/s 115BAC): ₹75,000 Standard Deduction + full Section 87A rebate up to ₹12,00,000 taxable income (up to ₹12,75,000 Gross Salary = ₹0 tax!), plus marginal relief above ₹12L.\n• Old Regime: ₹50,000 Standard Deduction + PT ₹2,400 + Section 80C/80CCE (up to ₹1.5L) + 80CCD(1B) (₹50k) + 80D + Sec 24 home loan interest.\n• Check the Dashboard Bar Graph or Income Tax page to compare both instantly.',
    recommendedModule: 'income_tax',
  },
  {
    keywords: ['salary', 'apply', 'nps', 'egis', 'kgid', 'save', 'login', 'logout', 'ವೇತನ', 'ಅನ್ವಯಿಸಿ', 'ಉಳಿಸಿ', 'ಲಾಗಿನ್'],
    answerKn:
      'ವಾರ್ಷಿಕ ವೇತನ ಪಟ್ಟಿ ತುಂಬಿ Apply ಮಾಡುವ ಹಂತಗಳು:\n1. "ವಾರ್ಷಿಕ ವೇತನ ಪಟ್ಟಿ" ತೆರೆದು KGID, ಹೆಸರು, ಹುದ್ದೆ, ಶಾಲೆ ಮತ್ತು PAN ಹಾಕಿ.\n2. ಮಾರ್ಚ್ ಮೂಲ ವೇತನ (7ನೇ ವೇತನ ಬಡ್ತಿ ಆಟೋ-ಫಿಲ್ ಆಗುತ್ತದೆ), ಬಡ್ತಿ ತಿಂಗಳು, HRA% ಮತ್ತು DA ಜಾರಿ ತಿಂಗಳು ಆಯ್ಕೆ ಮಾಡಿ.\n3. NPS 10%, EGIS (₹480), PT (₹200), LIC, KGID, KGID Loan ನಮೂದಿಸಿ.\n4. "ವೇತನ ಪಟ್ಟಿಗೆ ಅನ್ವಯಿಸಿ" (Apply) ಒತ್ತಿ — ಪೂರ್ಣ 16-ಸಾಲಿನ ವೇತನ ಪಟ್ಟಿ ಸಿದ್ಧವಾಗುತ್ತದೆ.\n5. "ಎಲ್ಲಾ ಮಾಹಿತಿ ಉಳಿಸಿ" ಒತ್ತಿದರೆ KGID ಸಂಖ್ಯೆಗೆ ಸೇವ್ ಆಗುತ್ತದೆ.',
    answerEn:
      'Steps to fill & apply the Annual Salary Sheet:\n1. Open "Annual Salary Sheet" and fill KGID No., Name, Designation, Work Place, and PAN.\n2. Enter March Starting Basic Pay (7th Pay increment auto-fills), Increment Month, HRA %, and DA Implemented Months.\n3. Verify NPS 10%, EGIS (₹480), PT (₹200), LIC, KGID, and KGID Loan.\n4. Click "Apply to Annual Salary Sheet" to calculate all 16 rows immediately.\n5. Click "Save All Employee Data" to save permanently under your KGID No.',
    recommendedVideo: 'salary_guide',
    recommendedModule: 'annual_salary',
  },
];

export function findOfflineGuideAnswer(
  query: string,
  language: 'kn' | 'en',
): {
  reply: string;
  recommendedVideo?: TutorialVideoId;
  recommendedModule?: ModuleId;
} {
  const normalized = query.toLowerCase().trim();
  let bestMatch: OfflineKnowledgeEntry | null = null;
  let bestScore = 0;

  for (const entry of OFFLINE_KNOWLEDGE_BASE) {
    let score = 0;
    for (const kw of entry.keywords) {
      if (normalized.includes(kw.toLowerCase())) {
        score += kw.length > 4 ? 3 : 2;
      }
    }
    if (score > bestScore) {
      bestScore = score;
      bestMatch = entry;
    }
  }

  if (bestMatch) {
    return {
      reply: language === 'kn' ? bestMatch.answerKn : bestMatch.answerEn,
      recommendedVideo: bestMatch.recommendedVideo,
      recommendedModule: bestMatch.recommendedModule,
    };
  }

  return {
    reply:
      language === 'kn'
        ? 'ಈ ಆ್ಯಪ್ ಬಳಸಲು ಮುಖ್ಯ 3 ಹಂತಗಳು:\n1. "ವಾರ್ಷಿಕ ವೇತನ ಪಟ್ಟಿ"ಯಲ್ಲಿ ಮೂಲ ವೇತನ, ಬಡ್ತಿ, DA, HRA ಮತ್ತು ಕಡಿತಗಳನ್ನು ಹಾಕಿ "ಅನ್ವಯಿಸಿ" (Apply) ಒತ್ತಿ.\n2. "ಫಾರಂ ನಂ. 16" ನಲ್ಲಿ ನಿಮ್ಮ ತಾಲೂಕು ಮತ್ತು DDO ವಿವರ ಆಯ್ಕೆ ಮಾಡಿ 2 ಪುಟದ PDF ಡೌನ್‌ಲೋಡ್ ಮಾಡಿ.\n3. ಡ್ಯಾಶ್‌ಬೋರ್ಡ್‌ನಲ್ಲಿರುವ "ವೇತನ ಪಟ್ಟಿ + ಫಾರಂ 16 — ಒಂದೇ PDF ಡೌನ್‌ಲೋಡ್" ಒತ್ತಿ ಎರಡನ್ನೂ ಒಂದೇ ಫೈಲ್‌ನಲ್ಲಿ ಪಡೆಯಿರಿ.\n\nಹಂತ-ಹಂತದ ಕನ್ನಡ & English ಧ್ವನಿ ಸಹಿತ ವಿಡಿಯೋ ನೋಡಲು ಮೇಲಿನ "ವಿಡಿಯೋ ಮಾರ್ಗದರ್ಶಿ" ಟ್ಯಾಬ್ ತೆರೆಯಿರಿ!'
        : 'Here are the 3 main steps to use Tax Calculator by S R Angadi:\n1. In "Annual Salary Sheet", enter Basic Pay (7th Pay increment auto-fills), HRA%, DA months & deductions, then click "Apply".\n2. In "Form No. 16", select your Taluk (auto-fills DDO address & PIN), pick New or Old Regime, and download the 2-page PDF.\n3. On the Dashboard, tap "Download Salary Sheet + Form 16 (1 PDF)" to get both reports in one single 3-page PDF.\n\nSwitch to the "Video Guides" tab above to watch animated step-by-step Kannada & English voice tutorials!',
    recommendedVideo: 'salary_guide',
  };
}
