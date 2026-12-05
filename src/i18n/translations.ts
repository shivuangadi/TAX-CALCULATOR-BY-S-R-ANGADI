import type { Language } from '../types';

export interface TranslationDictionary {
  app: {
    title: string;
    shortTitle: string;
    attribution: string;
    region: string;
    audience: string;
    financialYearLabel: string;
    assessmentYearShort: string;
    loading: string;
    phaseLabel: string;
    activeInPhase1: string;
    scheduledForPhase: string;
  };
  auth: {
    welcomeHeadline: string;
    welcomeSubtitle: string;
    registeredRecordTitle: string;
    registeredRecordHint: string;
    signInWithGoogle: string;
    signingIn: string;
    orDivider: string;
    continueAsGuest: string;
    guestNote: string;
    privacyPoint1Title: string;
    privacyPoint1Desc: string;
    privacyPoint2Title: string;
    privacyPoint2Desc: string;
    privacyPoint3Title: string;
    privacyPoint3Desc: string;
    authErrorPopupClosed: string;
    authErrorGeneric: string;
    unverifiedEmailError: string;
    signOut: string;
    switchAccount: string;
  };
  registration: {
    title: string;
    subtitle: string;
    newRecordNotice: string;
    fullName: string;
    fullNamePlaceholder: string;
    email: string;
    emailReadOnlyNote: string;
    mobile: string;
    mobilePlaceholder: string;
    optionalTag: string;
    employeeCategory: string;
    designation: string;
    designationPlaceholder: string;
    department: string;
    departmentPlaceholder: string;
    district: string;
    taluk: string;
    talukSelectPlaceholder: string;
    talukOtherPlaceholder: string;
    schoolOrOffice: string;
    schoolOrOfficePlaceholder: string;
    preferredLanguage: string;
    privacyAssurance: string;
    submitButton: string;
    submitting: string;
    cancelAndSignOut: string;
  };
  nav: {
    collapseSidebar: string;
    expandSidebar: string;
    openMenu: string;
    closeMenu: string;
    notifications: string;
    guestUser: string;
    roleEmployee: string;
    roleSuperAdmin: string;
    roleGuest: string;
  };
  dashboard: {
    greetingRegistered: string;
    greetingGuest: string;
    guestBannerTitle: string;
    guestBannerDesc: string;
    guestBannerCta: string;
    quickAccessTitle: string;
    quickAccessSubtitle: string;
    recentlyUsedTitle: string;
    recentlyUsedEmpty: string;
    notificationsTitle: string;
    notificationsEmpty: string;
    circularsTitle: string;
    circularsEmpty: string;
    viewAll: string;
    openModule: string;
    usefulInfoTitle: string;
    usefulInfoSubtitle: string;
    infoCard1Title: string;
    infoCard1Body: string;
    infoCard2Title: string;
    infoCard2Body: string;
    infoCard3Title: string;
    infoCard3Body: string;
    roadmapTitle: string;
    roadmapSubtitle: string;
    roadmapPhases: Array<{
      phase: string;
      status: 'completed' | 'upcoming';
      title: string;
      summary: string;
    }>;
  };
  profile: {
    title: string;
    subtitle: string;
    editButton: string;
    saveButton: string;
    saving: string;
    cancelButton: string;
    savedSuccess: string;
    saveError: string;
    accountInfoTitle: string;
    serviceInfoTitle: string;
    roleLabel: string;
    roleImmutableNote: string;
    notProvided: string;
    guestLockedTitle: string;
    guestLockedDesc: string;
    guestSignInCta: string;
  };
  settings: {
    title: string;
    subtitle: string;
    languageSectionTitle: string;
    languageSectionDesc: string;
    kannadaOption: string;
    englishOption: string;
    languageSyncedNote: string;
    pwaSectionTitle: string;
    pwaSectionDesc: string;
    pwaInstalledStatus: string;
    pwaBrowserStatus: string;
    pwaInstallButton: string;
    pwaIosButton: string;
    pwaIosModalTitle: string;
    pwaIosStep1: string;
    pwaIosStep2: string;
    pwaManualHint: string;
    close: string;
    connectivityTitle: string;
    onlineStatus: string;
    offlineStatus: string;
    offlineCachePrivacyNote: string;
    accountSectionTitle: string;
    accountSectionDesc: string;
    signedInAs: string;
    guestSessionActive: string;
  };
  placeholder: {
    statusLabel: string;
    awaitingPdfLabel: string;
    awaitingPdfHeading: string;
    awaitingPdfBody: string;
    honestyHeading: string;
    honestyBody: string;
    plannedCapabilitiesTitle: string;
    backToDashboard: string;
    activeFyContext: string;
    verificationStandardTitle: string;
  };
  offline: {
    bannerText: string;
    syncNotice: string;
  };
  notificationsDrawer: {
    title: string;
    subtitle: string;
    emptyTitle: string;
    emptyDesc: string;
    close: string;
  };
  errorBoundary: {
    title: string;
    description: string;
    reloadButton: string;
  };
}

export const TRANSLATIONS: Record<Language, TranslationDictionary> = {
  kn: {
    app: {
      title: 'Tax Calculator',
      shortTitle: 'Tax Calculator',
      attribution: 'by S R Angadi (ಶ್ರೀ ಎಸ್. ಆರ್. ಅಂಗಡಿ)',
      region: 'ಬೆಳಗಾವಿ ಜಿಲ್ಲೆ, ಕರ್ನಾಟಕ',
      audience: 'ಕರ್ನಾಟಕ ಸರ್ಕಾರಿ ಶಿಕ್ಷಕರು ಮತ್ತು ಸರ್ಕಾರಿ ನೌಕರರಿಗಾಗಿ',
      financialYearLabel: 'ಆರ್ಥಿಕ ವರ್ಷ',
      assessmentYearShort: 'AY',
      loading: 'ಲೋಡ್ ಆಗುತ್ತಿದೆ...',
      phaseLabel: 'ಹಂತ',
      activeInPhase1: 'ಹಂತ 1 • ಸಕ್ರಿಯ',
      scheduledForPhase: 'ಅಭಿವೃದ್ಧಿ ಹಂತ',
    },
    auth: {
      welcomeHeadline: 'ಕರ್ನಾಟಕ ಸರ್ಕಾರಿ ಶಿಕ್ಷಕರು ಮತ್ತು ನೌಕರರ ಆದಾಯ ತೆರಿಗೆ ವೇದಿಕೆ',
      welcomeSubtitle:
        'ವಾರ್ಷಿಕ ವೇತನ ಪಟ್ಟಿ, ಡೈನಮಿಕ್ DA/HRA/NPS ಲೆಕ್ಕಾಚಾರ, ಆದಾಯ ತೆರಿಗೆ (FY 2026-27), ಫಾರಂ ನಂ. 16 ಜನರೇಟರ್/ಅಪ್‌ಲೋಡ್ ಮತ್ತು ಶಿಕ್ಷಕರ ಬಲ್ಕ್ Excel ಟ್ಯಾಕ್ಸ್ ಫಾರಂ ತಯಾರಿಕೆಗಾಗಿ ಸರಳ ಹಾಗೂ ಸುರಕ್ಷಿತ ದ್ವಿಭಾಷಾ ವೇದಿಕೆ.',
      registeredRecordTitle: 'ನೋಂದಾಯಿತ ನೌಕರರ ಪ್ರವೇಶ',
      registeredRecordHint:
        'ಡೇಟಾಬೇಸ್‌ನಲ್ಲಿ ಈಗಾಗಲೇ ನೋಂದಾಯಿತವಾಗಿರುವ ನಿಮ್ಮ ದಾಖಲೆಗಳನ್ನು ಪ್ರವೇಶಿಸಲು Google ಖಾತೆಯ ಮೂಲಕ ಸೈನ್ ಇನ್ ಮಾಡಿ. ಮೊದಲ ಬಾರಿಗೆ ಪ್ರವೇಶಿಸುತ್ತಿದ್ದರೆ ಸರಳ ನೋಂದಣಿ ಫಾರ್ಮ್ ಕಾಣಿಸುತ್ತದೆ.',
      signInWithGoogle: 'Google ಮೂಲಕ ಸೈನ್ ಇನ್ ಮಾಡಿ',
      signingIn: 'ಪರಿಶೀಲಿಸಲಾಗುತ್ತಿದೆ...',
      orDivider: 'ಅಥವಾ',
      continueAsGuest: 'ಅತಿಥಿಯಾಗಿ (Guest) ಮುಂದುವರಿಯಿರಿ',
      guestNote: 'ಅತಿಥಿ ಮೋಡ್‌ನಲ್ಲಿ ವೈಯಕ್ತಿಕ ದಾಖಲೆಗಳು ಉಳಿಯುವುದಿಲ್ಲ.',
      privacyPoint1Title: 'ಸಂಪೂರ್ಣ ಖಾಸಗಿ ದಾಖಲೆಗಳು',
      privacyPoint1Desc: 'ಪ್ರತಿ ನೌಕರರ ದಾಖಲೆಗಳು ಅವರ ಸ್ವಂತ ಖಾತೆಗೆ ಮಾತ್ರ ಸುರಕ್ಷಿತವಾಗಿ ಸೀಮಿತವಾಗಿರುತ್ತವೆ.',
      privacyPoint2Title: 'ಆಧಾರ್ ಅಥವಾ ಬ್ಯಾಂಕ್ ವಿವರ ಬೇಡ',
      privacyPoint2Desc: 'ಆಧಾರ್ ಸಂಖ್ಯೆ, ಬ್ಯಾಂಕ್ ಖಾತೆ ಸಂಖ್ಯೆ ಅಥವಾ ಅನಗತ್ಯ ಸೂಕ್ಷ್ಮ ಮಾಹಿತಿಯನ್ನು ಕೇಳುವುದಿಲ್ಲ.',
      privacyPoint3Title: 'ಪರಿಶೀಲಿಸಿದ ತೆರಿಗೆ ನಿಯಮಗಳು ಮಾತ್ರ',
      privacyPoint3Desc: 'ಯಾವುದೇ ಕಲ್ಪಿತ ತೆರಿಗೆ ದರಗಳು ಅಥವಾ ಅಪರಿಶೀಲಿತ ವೇತನ ಟೇಬಲ್‌ಗಳನ್ನು ಪ್ರದರ್ಶಿಸುವುದಿಲ್ಲ.',
      authErrorPopupClosed: 'ಸೈನ್ ಇನ್ ವಿಂಡೋ ಮುಚ್ಚಲಾಗಿದೆ. ದಯವಿಟ್ಟು ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.',
      authErrorGeneric: 'ಸೈನ್ ಇನ್ ಮಾಡಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ. ದಯವಿಟ್ಟು ನಿಮ್ಮ ಇಂಟರ್ನೆಟ್ ಸಂಪರ್ಕ ಪರಿಶೀಲಿಸಿ ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.',
      unverifiedEmailError: 'ನಿಮ್ಮ ಇಮೇಲ್ ವಿಳಾಸ ಪರಿಶೀಲಿಸಲ್ಪಟ್ಟಿಲ್ಲ. ದಯವಿಟ್ಟು ಪರಿಶೀಲಿಸಿದ Google ಖಾತೆಯನ್ನು ಬಳಸಿ.',
      signOut: 'ಲಾಗ್ ಔಟ್',
      switchAccount: 'ಬೇರೆ ಖಾತೆಯಿಂದ ಸೈನ್ ಇನ್',
    },
    registration: {
      title: 'ನೌಕರರ ನೋಂದಣಿ ಪೂರ್ಣಗೊಳಿಸಿ',
      subtitle: 'ನಿಮ್ಮ ಖಾಸಗಿ ಪ್ರೊಫೈಲ್ ರಚಿಸಲು ಕೆಳಗಿನ ಮೂಲ ಸೇವಾ ವಿವರಗಳನ್ನು ನಮೂದಿಸಿ.',
      newRecordNotice:
        'ನಿಮ್ಮ Google ಖಾತೆಗೆ ಡೇಟಾಬೇಸ್‌ನಲ್ಲಿ ಇನ್ನೂ ನೌಕರರ ದಾಖಲೆ ಕಂಡುಬಂದಿಲ್ಲ. ಒಮ್ಮೆ ನೋಂದಣಿ ಪೂರ್ಣಗೊಳಿಸಿದ ನಂತರ ಮುಂದಿನ ಬಾರಿ ನೇರವಾಗಿ ಡ್ಯಾಶ್‌ಬೋರ್ಡ್ ತೆರೆಯುತ್ತದೆ.',
      fullName: 'ಪೂರ್ಣ ಹೆಸರು',
      fullNamePlaceholder: 'ಉದಾ: ಶ್ರೀ / ಶ್ರೀಮತಿ ಪೂರ್ಣ ಹೆಸರು',
      email: 'ಇಮೇಲ್ ವಿಳಾಸ',
      emailReadOnlyNote: 'ನಿಮ್ಮ Google ಖಾತೆಯಿಂದ ಪರಿಶೀಲಿಸಲ್ಪಟ್ಟಿದೆ',
      mobile: 'ಮೊಬೈಲ್ ಸಂಖ್ಯೆ',
      mobilePlaceholder: 'ಉದಾ: 9845012345',
      optionalTag: 'ಐಚ್ಛಿಕ',
      employeeCategory: 'ನೌಕರರ ವರ್ಗ',
      designation: 'ಹುದ್ದೆ (Designation)',
      designationPlaceholder: 'ಉದಾ: ಸಹ ಶಿಕ್ಷಕರು / ಪ್ರಥಮ ದರ್ಜೆ ಸಹಾಯಕರು',
      department: 'ಇಲಾಖೆ (Department)',
      departmentPlaceholder: 'ಉದಾ: ಶಾಲಾ ಶಿಕ್ಷಣ ಇಲಾಖೆ',
      district: 'ಜಿಲ್ಲೆ',
      taluk: 'ತಾಲೂಕು',
      talukSelectPlaceholder: 'ತಾಲೂಕು ಆಯ್ಕೆ ಮಾಡಿ',
      talukOtherPlaceholder: 'ತಾಲೂಕು ಹೆಸರನ್ನು ನಮೂದಿಸಿ',
      schoolOrOffice: 'ಶಾಲೆ ಅಥವಾ ಕಛೇರಿ ಹೆಸರು',
      schoolOrOfficePlaceholder: 'ಉದಾ: ಸರ್ಕಾರಿ ಪ್ರೌಢ ಶಾಲೆ, ಬೆಳಗಾವಿ',
      preferredLanguage: 'ಆದ್ಯತೆಯ ಭಾಷೆ',
      privacyAssurance:
        'ಗಮನಿಸಿ: ಆಧಾರ್ ಸಂಖ್ಯೆ, PAN ಅಥವಾ ಬ್ಯಾಂಕ್ ಖಾತೆ ವಿವರಗಳನ್ನು ಇಲ್ಲಿ ನಮೂದಿಸಬೇಡಿ. ನಿಮ್ಮ ವಿವರಗಳು Firestore ಸುರಕ್ಷತಾ ನಿಯಮಗಳ ಅಡಿಯಲ್ಲಿ ನಿಮಗೆ ಮಾತ್ರ ಗೋಚರಿಸುತ್ತವೆ.',
      submitButton: 'ನೋಂದಣಿ ಉಳಿಸಿ ಮತ್ತು ಮುಂದುವರಿಯಿರಿ',
      submitting: 'ಉಳಿಸಲಾಗುತ್ತಿದೆ...',
      cancelAndSignOut: 'ರದ್ದುಗೊಳಿಸಿ ಮತ್ತು ಲಾಗ್ ಔಟ್ ಮಾಡಿ',
    },
    nav: {
      collapseSidebar: 'ಮೆನು ಕುಗ್ಗಿಸಿ',
      expandSidebar: 'ಮೆನು ವಿಸ್ತರಿಸಿ',
      openMenu: 'ಮೆನು ತೆರೆಯಿರಿ',
      closeMenu: 'ಮೆನು ಮುಚ್ಚಿರಿ',
      notifications: 'ಸೂಚನೆಗಳು',
      guestUser: 'ಅತಿಥಿ ಬಳಕೆದಾರರು',
      roleEmployee: 'ನೋಂದಾಯಿತ ನೌಕರರು',
      roleSuperAdmin: 'ಸೂಪರ್ ಅಡ್ಮಿನ್',
      roleGuest: 'ಅತಿಥಿ ಮೋಡ್',
    },
    dashboard: {
      greetingRegistered: 'ನಮಸ್ಕಾರ,',
      greetingGuest: 'ಸುಸ್ವಾಗತ, ಅತಿಥಿ ಬಳಕೆದಾರರೇ',
      guestBannerTitle: 'ನೀವು ಪ್ರಸ್ತುತ ಅತಿಥಿ (Guest) ಮೋಡ್‌ನಲ್ಲಿದ್ದೀರಿ',
      guestBannerDesc:
        'ನಿಮ್ಮ ಪ್ರೊಫೈಲ್, ತೆರಿಗೆ ಲೆಕ್ಕಾಚಾರಗಳು ಮತ್ತು ವೈಯಕ್ತಿಕ ಸೇವಾ ದಾಖಲೆಗಳನ್ನು ಸುರಕ್ಷಿತವಾಗಿ ಉಳಿಸಲು Google ಖಾತೆಯ ಮೂಲಕ ಸೈನ್ ಇನ್ ಮಾಡಿ.',
      guestBannerCta: 'ಈಗ ಸೈನ್ ಇನ್ ಮಾಡಿ',
      quickAccessTitle: 'ಆದಾಯ ತೆರಿಗೆ ಕಾರ್ಯಕ್ಷೇತ್ರ',
      quickAccessSubtitle: 'ಆರ್ಥಿಕ ವರ್ಷ 2026-27 (AY 2027-28) ತೆರಿಗೆ ಲೆಕ್ಕಾಚಾರಕ್ಕೆ ಅಗತ್ಯವಿರುವ 4 ಪ್ರಮುಖ ಹಂತಗಳು',
      recentlyUsedTitle: 'ಇತ್ತೀಚೆಗೆ ಬಳಸಿದ ಸಾಧನಗಳು',
      recentlyUsedEmpty: 'ನೀವು ಯಾವುದೇ ವಿಭಾಗವನ್ನು ತೆರೆದಾಗ ಇಲ್ಲಿ ತ್ವರಿತ ಶಾರ್ಟ್‌ಕಟ್ ಕಾಣಿಸುತ್ತದೆ.',
      notificationsTitle: 'ಪ್ರಮುಖ ಸೂಚನೆಗಳು',
      notificationsEmpty:
        'ಪ್ರಸ್ತುತ ಯಾವುದೇ ಅಧಿಕೃತ ಸೂಚನೆಗಳನ್ನು ಪ್ರಕಟಿಸಲಾಗಿಲ್ಲ. ನಿರ್ವಾಹಕರು ಪರಿಶೀಲಿಸಿದ ಸೂಚನೆಗಳನ್ನು ಪ್ರಕಟಿಸಿದಾಗ ಇಲ್ಲಿ ತಕ್ಷಣ ಕಾಣಿಸುತ್ತವೆ.',
      circularsTitle: 'ವೇತನ ಪಟ್ಟಿ ಮತ್ತು ಬಡ್ತಿ ಚಾರ್ಟ್ ಸ್ಥಿತಿ',
      circularsEmpty:
        'ನಿಮ್ಮ ಅಧಿಕೃತ PDF ಮಾದರಿಯಂತೆ 16-ಸಾಲು × 18-ಕಾಲಂ ವಾರ್ಷಿಕ ವೇತನ ಪಟ್ಟಿ, ಕರ್ನಾಟಕ 7ನೇ ವೇತನ ಆಯೋಗದ (G.O. FD 21 SRP 2024) ಸ್ವಯಂಚಾಲಿತ ಬಡ್ತಿ ಚಾರ್ಟ್, ಡೈನಮಿಕ್ DA/HRA/NPS (10%) ಮತ್ತು ಆದಾಯ ತೆರಿಗೆ ಸ್ಟೇಟ್‌ಮೆಂಟ್ ಈಗ ಸಂಪೂರ್ಣವಾಗಿ ಸಕ್ರಿಯವಾಗಿದೆ.',
      viewAll: 'ವೇತನ ಪಟ್ಟಿ ತೆರೆಯಿರಿ',
      openModule: 'ತೆರೆಯಿರಿ',
      usefulInfoTitle: 'ತೆರಿಗೆ ಲೆಕ್ಕಾಚಾರದ ಪ್ರಮುಖ ನಿಯಮಗಳು',
      usefulInfoSubtitle: 'ನಿಮ್ಮ ಅಧಿಕೃತ PDF ಮಾದರಿಯಂತೆ ಸಿದ್ಧಪಡಿಸಲಾದ ಪ್ರಮುಖ ಅಂಶಗಳು',
      infoCard1Title: 'ಡೈನಮಿಕ್ ವಾರ್ಷಿಕ ವೇತನ ಪಟ್ಟಿ (ಸಕ್ರಿಯ)',
      infoCard1Body:
        'ಮೂಲ ವೇತನ, ಬಡ್ತಿ ತಿಂಗಳು, DA%, HRA% ಮತ್ತು NPS (Basic + DA ಯ 10%) ಹಾಕಿದ ತಕ್ಷಣ ಮಾರ್ಚ್–ಫೆಬ್ರವರಿ ವೇತನ, DA ಬಾಕಿ, EL ಎನ್‌ಕ್ಯಾಶ್‌ಮೆಂಟ್, LIC, GPF, KGID, KGID LOAN ಕಡಿತಗಳು ತಕ್ಷಣ ಲೆಕ್ಕವಾಗುತ್ತವೆ.',
      infoCard2Title: 'ಫಾರಂ ನಂ. 16 ಜನರೇಟ್ ಮತ್ತು ಅಪ್‌ಲೋಡ್',
      infoCard2Body:
        'ವೇತನ ಪಟ್ಟಿಯಿಂದ ಫಾರಂ 16 ತಯಾರಿಸಿ ಡೌನ್‌ಲೋಡ್ ಮಾಡಬಹುದು ಅಥವಾ ಈಗಾಗಲೇ ಇರುವ ಫಾರಂ 16 PDF ಅಪ್‌ಲೋಡ್ ಮಾಡಿ ತೆರಿಗೆ ಲೆಕ್ಕಾಚಾರ ಮಾಡಬಹುದು.',
      infoCard3Title: 'ಶಿಕ್ಷಕರ ಬಲ್ಕ್ Excel ಟ್ಯಾಕ್ಸ್ ಫಾರಂ',
      infoCard3Body:
        'ಎಲ್ಲಾ ಶಿಕ್ಷಕರ ವೇತನ ವಿವರಗಳಿರುವ Excel ಡಾಟಾ ಶೀಟ್ ಅಪ್‌ಲೋಡ್ ಮಾಡಿ ಒಂದೇ ಬಾರಿಗೆ ಮಾಸ್ ಟ್ಯಾಕ್ಸ್ ಲೆಕ್ಕಾಚಾರ ಮತ್ತು ಪ್ರತ್ಯೇಕ ಟ್ಯಾಕ್ಸ್ ಫಾರಂಗಳನ್ನು ಡೌನ್‌ಲೋಡ್ ಮಾಡಬಹುದು.',
      roadmapTitle: 'ಅಭಿವೃದ್ಧಿ ಹಂತಗಳ ಸ್ಥಿತಿ',
      roadmapSubtitle: 'ಕೇವಲ ಆದಾಯ ತೆರಿಗೆ ಲೆಕ್ಕಾಚಾರಕ್ಕೆ ಕೇಂದ್ರೀಕೃತವಾದ ಹಂತವಾರು ನಿರ್ಮಾಣ',
      roadmapPhases: [
        {
          phase: 'ಹಂತ 1',
          status: 'completed',
          title: 'ಮೂಲ ವ್ಯವಸ್ಥೆ, ಮೆನು ಸರಳೀಕರಣ, ಭದ್ರತೆ ಮತ್ತು PWA',
          summary: 'ಕನ್ನಡ/ಇಂಗ್ಲಿಷ್ ಡ್ಯಾಶ್‌ಬೋರ್ಡ್, ಟ್ಯಾಕ್ಸ್-ಕೇಂದ್ರೀಕೃತ ಮೆನು, Google ಲಾಗಿನ್, Firestore ಸುರಕ್ಷತಾ ನಿಯಮಗಳು, ಪ್ರೊಫೈಲ್ ಮತ್ತು PWA.',
        },
        {
          phase: 'ಹಂತ 2',
          status: 'completed',
          title: 'ವಾರ್ಷಿಕ ವೇತನ ಪಟ್ಟಿ (ಅಧಿಕೃತ PDF ಮಾದರಿ) ಮತ್ತು ಆದಾಯ ತೆರಿಗೆ ಕ್ಯಾಲ್ಕುಲೇಟರ್',
          summary: '16-ಸಾಲು × 18-ಕಾಲಂ ಡೈನಮಿಕ್ ವೇತನ ಪಟ್ಟಿ (Basic, ಬಡ್ತಿ ತಿಂಗಳು, DA%, HRA%, NPS 10%, DA-Arr, EL, LIC, GPF, KGID, KGID LOAN) + FY 2026-27/2025-26/2024-25 Old/New ಕ್ಯಾಲ್ಕುಲೇಟರ್ ಮತ್ತು A4 ಮುದ್ರಣ.',
        },
        {
          phase: 'ಹಂತ 3',
          status: 'upcoming',
          title: 'ಫಾರಂ ನಂ. 16 (ಜನರೇಟ್ / ಅಪ್‌ಲೋಡ್) ಮತ್ತು ಬಲ್ಕ್ Excel ಟ್ಯಾಕ್ಸ್',
          summary: 'ಫಾರಂ 16 PDF ಜನರೇಟರ್, ಫಾರಂ 16 ಅಪ್‌ಲೋಡ್ ಟ್ಯಾಕ್ಸ್ ಕ್ಯಾಲ್ಕುಲೇಟರ್, ಮತ್ತು ಶಿಕ್ಷಕರ Excel ಶೀಟ್ ಅಪ್‌ಲೋಡ್ ಮಾಡಿ ಬಲ್ಕ್ ಟ್ಯಾಕ್ಸ್ ಫಾರಂ ಡೌನ್‌ಲೋಡ್.',
        },
        {
          phase: 'ಹಂತ 4',
          status: 'upcoming',
          title: 'ನನ್ನ ದಾಖಲೆಗಳು ಮತ್ತು ಅಡ್ಮಿನ್ ನಿಯಂತ್ರಣ',
          summary: 'ಉಳಿಸಿದ ಟ್ಯಾಕ್ಸ್ ಫಾರಂಗಳ ಖಾಸಗಿ ಲಾಕರ್, DA%/HRA%/ತೆರಿಗೆ ನಿಯಮಗಳ ಅಡ್ಮಿನ್ ನಿರ್ವಹಣೆ ಮತ್ತು A4 ಕನ್ನಡ/ಇಂಗ್ಲಿಷ್ ಮುದ್ರಣ ಪರೀಕ್ಷೆ.',
        },
      ],
    },
    profile: {
      title: 'ನನ್ನ ಪ್ರೊಫೈಲ್',
      subtitle: 'ನಿಮ್ಮ ನೋಂದಾಯಿತ ಸೇವಾ ವಿವರಗಳನ್ನು ಇಲ್ಲಿ ವೀಕ್ಷಿಸಬಹುದು ಮತ್ತು ಅಗತ್ಯವಿದ್ದಾಗ ನವೀಕರಿಸಬಹುದು.',
      editButton: 'ವಿವರ ತಿದ್ದುಪಡಿ ಮಾಡಿ',
      saveButton: 'ಬದಲಾವಣೆಗಳನ್ನು ಉಳಿಸಿ',
      saving: 'ಉಳಿಸಲಾಗುತ್ತಿದೆ...',
      cancelButton: 'ರದ್ದುಗೊಳಿಸಿ',
      savedSuccess: 'ನಿಮ್ಮ ಪ್ರೊಫೈಲ್ ವಿವರಗಳನ್ನು ಸುರಕ್ಷಿತವಾಗಿ ನವೀಕರಿಸಲಾಗಿದೆ.',
      saveError: 'ವಿವರಗಳನ್ನು ಉಳಿಸಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ. ದಯವಿಟ್ಟು ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.',
      accountInfoTitle: 'ಖಾತೆ ಮತ್ತು ಪಾತ್ರ ವಿವರ',
      serviceInfoTitle: 'ನೌಕರರ ಸೇವಾ ವಿವರಗಳು',
      roleLabel: 'ಖಾತೆ ಪಾತ್ರ',
      roleImmutableNote: 'ಭದ್ರತಾ ಕಾರಣಗಳಿಂದ ಬಳಕೆದಾರರು ತಮ್ಮ ಪಾತ್ರವನ್ನು ಬದಲಾಯಿಸಲು ಸಾಧ್ಯವಿಲ್ಲ.',
      notProvided: 'ನಮೂದಿಸಲಾಗಿಲ್ಲ',
      guestLockedTitle: 'ನೋಂದಾಯಿತ ಖಾತೆ ಅಗತ್ಯವಿದೆ',
      guestLockedDesc:
        'ವೈಯಕ್ತಿಕ ಪ್ರೊಫೈಲ್ ವೀಕ್ಷಿಸಲು ಮತ್ತು ಉಳಿಸಲು ದಯವಿಟ್ಟು Google ಖಾತೆಯ ಮೂಲಕ ಸೈನ್ ಇನ್ ಮಾಡಿ.',
      guestSignInCta: 'Google ಮೂಲಕ ಸೈನ್ ಇನ್ ಮಾಡಿ',
    },
    settings: {
      title: 'ಸೆಟ್ಟಿಂಗ್ಸ್',
      subtitle: 'ಭಾಷೆ, ಮೊಬೈಲ್ ಆ್ಯಪ್ ಇನ್‌ಸ್ಟಾಲ್, ಸಂಪರ್ಕ ಸ್ಥಿತಿ ಮತ್ತು ಖಾತೆ ನಿರ್ವಹಣೆ.',
      languageSectionTitle: 'ಭಾಷೆ ಆಯ್ಕೆ (Language)',
      languageSectionDesc: 'ಇಡೀ ಅಪ್ಲಿಕೇಶನ್ ಮೆನು, ಫಾರ್ಮ್ ಮತ್ತು ವರದಿಗಳ ಭಾಷೆಯನ್ನು ತಕ್ಷಣ ಬದಲಾಯಿಸಿ.',
      kannadaOption: 'ಕನ್ನಡ (ಪೂರ್ವನಿಯೋಜಿತ)',
      englishOption: 'English',
      languageSyncedNote: 'ನೋಂದಾಯಿತ ಖಾತೆಯಲ್ಲಿ ನಿಮ್ಮ ಭಾಷೆಯ ಆಯ್ಕೆ ಸ್ವಯಂಚಾಲಿತವಾಗಿ ಉಳಿಯುತ್ತದೆ.',
      pwaSectionTitle: 'ಮೊಬೈಲ್ ಆ್ಯಪ್ ಇನ್‌ಸ್ಟಾಲ್ (PWA)',
      pwaSectionDesc: 'ನಿಮ್ಮ ಫೋನ್ ಅಥವಾ ಕಂಪ್ಯೂಟರ್ ಹೋಮ್ ಸ್ಕ್ರೀನ್‌ನಲ್ಲಿ ಆ್ಯಪ್ ರೀತಿಯಲ್ಲಿ ಬಳಸಿ.',
      pwaInstalledStatus: 'ಈ ಆ್ಯಪ್ ಈಗಾಗಲೇ ನಿಮ್ಮ ಸಾಧನದಲ್ಲಿ ಇನ್‌ಸ್ಟಾಲ್ ಆಗಿದೆ (Standalone Mode).',
      pwaBrowserStatus: 'ಬ್ರೌಸರ್‌ನಲ್ಲಿ ಚಾಲನೆಯಲ್ಲಿದೆ. ಸುಲಭ ಪ್ರವೇಶಕ್ಕಾಗಿ ಹೋಮ್ ಸ್ಕ್ರೀನ್‌ಗೆ ಸೇರಿಸಿ.',
      pwaInstallButton: 'ಆ್ಯಪ್ ಇನ್‌ಸ್ಟಾಲ್ ಮಾಡಿ',
      pwaIosButton: 'iPhone / iPad ನಲ್ಲಿ ಇನ್‌ಸ್ಟಾಲ್ ವಿಧಾನ',
      pwaIosModalTitle: 'iPhone / iPad ನಲ್ಲಿ ಇನ್‌ಸ್ಟಾಲ್ ಮಾಡುವ ವಿಧಾನ',
      pwaIosStep1: '1. Safari ಬ್ರೌಸರ್‌ನ ಕೆಳಗಿರುವ Share (ಹಂಚಿಕೊಳ್ಳಿ) ಬಟನ್ ಒತ್ತಿರಿ.',
      pwaIosStep2: '2. ಕೆಳಗೆ ಸ್ಕ್ರಾಲ್ ಮಾಡಿ "Add to Home Screen" ಆಯ್ಕೆ ಮಾಡಿ.',
      pwaManualHint: 'ನಿಮ್ಮ ಬ್ರೌಸರ್ ಮೆನುವಿನಲ್ಲಿ "Add to Home Screen" ಅಥವಾ "Install App" ಆಯ್ಕೆಯ ಮೂಲಕವೂ ಇನ್‌ಸ್ಟಾಲ್ ಮಾಡಬಹುದು.',
      close: 'ಮುಚ್ಚಿರಿ',
      connectivityTitle: 'ಇಂಟರ್ನೆಟ್ ಸಂಪರ್ಕ ಮತ್ತು ಗೌಪ್ಯತೆ',
      onlineStatus: 'ಆನ್‌ಲೈನ್ — ಕ್ಲೌಡ್ ಸಿಂಕ್ ಸಕ್ರಿಯವಾಗಿದೆ',
      offlineStatus: 'ಆಫ್‌ಲೈನ್ — ಸ್ಟ್ಯಾಟಿಕ್ ಶೆಲ್ ಮಾತ್ರ ಲಭ್ಯವಿದೆ',
      offlineCachePrivacyNote:
        'ಗೌಪ್ಯತೆ ಭದ್ರತೆ: ಆಫ್‌ಲೈನ್ ಕ್ಯಾಶ್‌ನಲ್ಲಿ ಕೇವಲ ಆ್ಯಪ್ ವಿನ್ಯಾಸ ಮತ್ತು ಫಾಂಟ್‌ಗಳನ್ನು ಮಾತ್ರ ಉಳಿಸಲಾಗುತ್ತದೆ. ನಿಮ್ಮ ವೈಯಕ್ತಿಕ ನೌಕರರ ದಾಖಲೆಗಳನ್ನು ಸಾರ್ವಜನಿಕ ಕ್ಯಾಶ್‌ನಲ್ಲಿ ಸಂಗ್ರಹಿಸುವುದಿಲ್ಲ.',
      accountSectionTitle: 'ಖಾತೆ ನಿರ್ವಹಣೆ',
      accountSectionDesc: 'ಪ್ರಸ್ತುತ ಸಕ್ರಿಯವಾಗಿರುವ ಲಾಗಿನ್ ಸೆಷನ್ ವಿವರ.',
      signedInAs: 'ಸೈನ್ ಇನ್ ಆಗಿರುವ ಖಾತೆ',
      guestSessionActive: 'ಅತಿಥಿ (Guest) ಸೆಷನ್ ಚಾಲನೆಯಲ್ಲಿದೆ',
    },
    placeholder: {
      statusLabel: 'ಅಭಿವೃದ್ಧಿ ಹಂತದ ವಿಭಾಗ',
      awaitingPdfLabel: 'PDF ಮಾದರಿ ನಿರೀಕ್ಷೆಯಲ್ಲಿದೆ',
      awaitingPdfHeading: 'ವೇತನ ಲೆಕ್ಕಾಚಾರದ PDF ಮಾದರಿ ಅಪ್‌ಲೋಡ್ ನಿರೀಕ್ಷೆಯಲ್ಲಿದೆ',
      awaitingPdfBody:
        'ನಿಮ್ಮ ಸ್ಪಷ್ಟ ಸೂಚನೆಯಂತೆ, ಅಧಿಕೃತ ವಾರ್ಷಿಕ ವೇತನ ಪಟ್ಟಿಯ PDF ಫೈಲ್ ಅನ್ನು ನೀವು ಹಂಚಿಕೊಳ್ಳುವವರೆಗೆ ವೇತನ ಲೆಕ್ಕಾಚಾರದ ಟೇಬಲ್ ಅನ್ನು ರಚಿಸಿಲ್ಲ. PDF ಅಪ್‌ಲೋಡ್ ಮಾಡಿದ ತಕ್ಷಣ ಅದೇ ನಿಖರ ಕಾಲಂಗಳು ಮತ್ತು ಸೂತ್ರಗಳೊಂದಿಗೆ ಡೈನಮಿಕ್ ಟೇಬಲ್ ನಿರ್ಮಿಸಲಾಗುತ್ತದೆ.',
      honestyHeading: 'ಈ ವಿಭಾಗವನ್ನು ಮುಂದಿನ ಹಂತದಲ್ಲಿ ಪರಿಶೀಲಿಸಿ ಬಿಡುಗಡೆ ಮಾಡಲಾಗುತ್ತದೆ',
      honestyBody:
        'ಕರ್ನಾಟಕ ಸರ್ಕಾರಿ ನೌಕರರಿಗೆ ನಿಖರ ಮತ್ತು ವಿಶ್ವಾಸಾರ್ಹ ಆದಾಯ ತೆರಿಗೆ ಲೆಕ್ಕಾಚಾರ ನೀಡುವುದು ನಮ್ಮ ಮೊದಲ ಆದ್ಯತೆ. ಆದ್ದರಿಂದ ಪರಿಶೀಲಿಸದ ಸೂತ್ರಗಳು ಅಥವಾ ಕಲ್ಪಿತ ಅಂಕಿಅಂಶಗಳನ್ನು ಇಲ್ಲಿ ಪ್ರದರ್ಶಿಸುತ್ತಿಲ್ಲ.',
      plannedCapabilitiesTitle: 'ಈ ವಿಭಾಗದಲ್ಲಿ ಸೇರ್ಪಡೆಯಾಗಲಿರುವ ನಿಖರ ಸೌಲಭ್ಯಗಳು',
      backToDashboard: 'ಡ್ಯಾಶ್‌ಬೋರ್ಡ್‌ಗೆ ಹಿಂತಿರುಗಿ',
      activeFyContext: 'ಆಯ್ಕೆಯಾದ ಆರ್ಥಿಕ ವರ್ಷ',
      verificationStandardTitle: 'ಪರಿಶೀಲನಾ ಬದ್ಧತೆ',
    },
    offline: {
      bannerText: 'ಆಫ್‌ಲೈನ್ ಮೋಡ್ — ಇಂಟರ್ನೆಟ್ ಸಂಪರ್ಕವಿಲ್ಲ.',
      syncNotice: 'ಪ್ರೊಫೈಲ್ ಉಳಿಸಲು ಮತ್ತು ಕ್ಲೌಡ್ ಡೇಟಾ ಪಡೆಯಲು ಆನ್‌ಲೈನ್ ಸಂಪರ್ಕ ಅಗತ್ಯವಿದೆ.',
    },
    notificationsDrawer: {
      title: 'ಸೂಚನೆಗಳು',
      subtitle: 'ಅಧಿಕೃತ ಪ್ರಕಟಣೆಗಳು ಮತ್ತು ನವೀಕರಣಗಳು',
      emptyTitle: 'ಯಾವುದೇ ಹೊಸ ಸೂಚನೆಗಳಿಲ್ಲ',
      emptyDesc: 'ಅಧಿಕೃತ ಸೂಚನೆಗಳು ಪ್ರಕಟವಾದಾಗ ಇಲ್ಲಿ ಕಾಣಿಸುತ್ತವೆ.',
      close: 'ಮುಚ್ಚಿರಿ',
    },
    errorBoundary: {
      title: 'ಅನಿರೀಕ್ಷಿತ ದೋಷ ಕಂಡುಬಂದಿದೆ',
      description: 'ಅಪ್ಲಿಕೇಶನ್ ಪ್ರದರ್ಶನದಲ್ಲಿ ತಾಂತ್ರಿಕ ಸಮಸ್ಯೆ ಉಂಟಾಗಿದೆ. ದಯವಿಟ್ಟು ಪುಟವನ್ನು ಮರುಲೋಡ್ ಮಾಡಿ.',
      reloadButton: 'ಪುಟ ಮರುಲೋಡ್ ಮಾಡಿ',
    },
  },
  en: {
    app: {
      title: 'Tax Calculator',
      shortTitle: 'Tax Calculator',
      attribution: 'by S R Angadi',
      region: 'Belagavi District, Karnataka',
      audience: 'For Karnataka Government Teachers & Government Employees',
      financialYearLabel: 'Financial Year',
      assessmentYearShort: 'AY',
      loading: 'Loading...',
      phaseLabel: 'Phase',
      activeInPhase1: 'Phase 1 • Active',
      scheduledForPhase: 'Planned for Phase',
    },
    auth: {
      welcomeHeadline: 'Income Tax Platform for Karnataka Government Teachers & Employees',
      welcomeSubtitle:
        'Focused bilingual (Kannada & English) platform for Dynamic Annual Salary Sheets, FY 2026-27 Income Tax Calculation, Form 16 Generation/Upload, and Bulk Excel Mass Tax Form Generation.',
      registeredRecordTitle: 'Registered Employee Sign-In',
      registeredRecordHint:
        'Sign in with Google to access your registered employee record in Firestore. First-time users will complete a quick registration form to create their private profile.',
      signInWithGoogle: 'Sign in with Google',
      signingIn: 'Verifying account...',
      orDivider: 'or',
      continueAsGuest: 'Continue as Guest',
      guestNote: 'Guest mode allows exploring public tools without saving personal records.',
      privacyPoint1Title: 'Strict Per-User Isolation',
      privacyPoint1Desc: 'Every employee record is locked strictly to the owner’s verified Firebase UID.',
      privacyPoint2Title: 'No Aadhaar or Bank Numbers',
      privacyPoint2Desc: 'We never request Aadhaar numbers, bank accounts, or unnecessary sensitive IDs.',
      privacyPoint3Title: 'Verified Tax Rules Only',
      privacyPoint3Desc: 'Zero fabricated tax slabs or unverified salary tables — built strictly to official format.',
      authErrorPopupClosed: 'Sign-in window was closed before completing. Please try again.',
      authErrorGeneric: 'Unable to sign in right now. Please check your internet connection and try again.',
      unverifiedEmailError: 'Your email address is not verified. Please sign in with a verified Google account.',
      signOut: 'Sign Out',
      switchAccount: 'Sign in with another account',
    },
    registration: {
      title: 'Complete Employee Registration',
      subtitle: 'Enter your basic service details once to create your private employee record.',
      newRecordNotice:
        'No existing employee record was found in the database for your Google account. Complete this one-time registration to proceed directly to the dashboard on future sign-ins.',
      fullName: 'Full Name',
      fullNamePlaceholder: 'e.g., Full Name as per Service Register',
      email: 'Email Address',
      emailReadOnlyNote: 'Verified from your Google account',
      mobile: 'Mobile Number',
      mobilePlaceholder: 'e.g., 9845012345',
      optionalTag: 'Optional',
      employeeCategory: 'Employee Category',
      designation: 'Designation',
      designationPlaceholder: 'e.g., Assistant Teacher / First Division Assistant',
      department: 'Department',
      departmentPlaceholder: 'e.g., Department of School Education',
      district: 'District',
      taluk: 'Taluk',
      talukSelectPlaceholder: 'Select Taluk',
      talukOtherPlaceholder: 'Enter Taluk name',
      schoolOrOffice: 'School or Office Name',
      schoolOrOfficePlaceholder: 'e.g., Government High School, Belagavi',
      preferredLanguage: 'Preferred Language',
      privacyAssurance:
        'Privacy Note: Do not enter Aadhaar, PAN, or bank account numbers. Your profile is protected by Firestore Security Rules and visible only to you.',
      submitButton: 'Save Registration & Continue',
      submitting: 'Saving registration...',
      cancelAndSignOut: 'Cancel and Sign Out',
    },
    nav: {
      collapseSidebar: 'Collapse sidebar',
      expandSidebar: 'Expand sidebar',
      openMenu: 'Open navigation menu',
      closeMenu: 'Close navigation menu',
      notifications: 'Notifications',
      guestUser: 'Guest User',
      roleEmployee: 'Registered Employee',
      roleSuperAdmin: 'Super Admin',
      roleGuest: 'Guest Mode',
    },
    dashboard: {
      greetingRegistered: 'Welcome,',
      greetingGuest: 'Welcome, Guest Visitor',
      guestBannerTitle: 'You are currently browsing in Guest Mode',
      guestBannerDesc:
        'Sign in with your Google account to save your employee profile, tax calculations, and private service records securely.',
      guestBannerCta: 'Sign In Now',
      quickAccessTitle: 'Core Income Tax Workspace',
      quickAccessSubtitle: '4 focused tools for FY 2026-27 (AY 2027-28) employee & bulk teacher tax calculation',
      recentlyUsedTitle: 'Recently Used Tools',
      recentlyUsedEmpty: 'Modules you visit will appear here for one-tap quick access.',
      notificationsTitle: 'Important Notifications',
      notificationsEmpty:
        'No official notifications have been published yet. Verified announcements published by administrators will appear here live.',
      circularsTitle: 'Official Statement & Increment Hike Status',
      circularsEmpty:
        'Your exact 16-row × 18-column Annual Salary Sheet, official Karnataka 7th Pay Commission (G.O. FD 21 SRP 2024) automatic Basic-to-Increment chart, dynamic DA%/HRA%/NPS (10%), and printable A4 Income Tax Statement & Form 16 are now live.',
      viewAll: 'Open Salary Sheet',
      openModule: 'Open',
      usefulInfoTitle: 'Focused Tax Calculation Scope',
      usefulInfoSubtitle: 'Built strictly to your official uploaded Karnataka employee tax statement format',
      infoCard1Title: 'Dynamic Annual Salary Sheet (Active)',
      infoCard1Body:
        'Enter Basic Pay, Increment Month, DA%, HRA%, and NPS (10% of Basic + DA) to auto-compute Mar–Feb salary, DA Arrears, EL Encashment, LIC, GPF, KGID & KGID LOAN.',
      infoCard2Title: 'Form 16 Generate & Upload',
      infoCard2Body:
        'Generate downloadable Form 16 statements or upload an existing Form 16 PDF to automatically calculate teachers’ Income Tax.',
      infoCard3Title: 'Bulk Excel Tax & Forms',
      infoCard3Body:
        'Upload an Excel sheet of teachers’ names and salaries for mass tax calculation and bulk generation/download of individual tax forms.',
      roadmapTitle: 'Streamlined Build Roadmap',
      roadmapSubtitle: 'Focused exclusively on accurate Income Tax calculation — unnecessary modules removed',
      roadmapPhases: [
        {
          phase: 'Phase 1',
          status: 'completed',
          title: 'Streamlined Foundation, Security & PWA',
          summary: 'Bilingual dashboard, focused tax menu, Google Sign-In, Firestore security rules, profile, and installable PWA.',
        },
        {
          phase: 'Phase 2',
          status: 'completed',
          title: 'Dynamic Annual Salary Sheet (Official PDF Format) & Income Tax Calculator',
          summary: 'Live 16-row × 18-column salary sheet (Basic, Increment Month, DA%, HRA%, NPS 10%, DA-Arr, EL, LIC, GPF, KGID, KGID LOAN) + FY 2026-27/2025-26/2024-25 Old/New Tax Calculator & A4 PDF Print.',
        },
        {
          phase: 'Phase 3',
          status: 'upcoming',
          title: 'Form 16 (Generate & Upload) + Bulk Excel Mass Tax Forms',
          summary: 'Generate downloadable Form 16, upload Form 16 PDF for tax calculation, and upload teachers Excel sheet for mass tax form generation & download.',
        },
        {
          phase: 'Phase 4',
          status: 'upcoming',
          title: 'My Documents Archive & Admin Rule Controls',
          summary: 'Private UID-scoped locker for saved Tax Forms/Form 16s, Admin DA%/HRA%/FY rule controls, and A4 Kannada/English PDF verification.',
        },
      ],
    },
    profile: {
      title: 'My Profile',
      subtitle: 'View and update your registered employee service information.',
      editButton: 'Edit Profile',
      saveButton: 'Save Changes',
      saving: 'Saving...',
      cancelButton: 'Cancel',
      savedSuccess: 'Your employee profile has been updated securely.',
      saveError: 'Could not save changes. Please verify your inputs and try again.',
      accountInfoTitle: 'Account & Role',
      serviceInfoTitle: 'Employee Service Details',
      roleLabel: 'Account Role',
      roleImmutableNote: 'For security, account roles are managed centrally and cannot be edited by users.',
      notProvided: 'Not provided',
      guestLockedTitle: 'Registered Account Required',
      guestLockedDesc:
        'Sign in with Google to create or edit your private employee profile.',
      guestSignInCta: 'Sign in with Google',
    },
    settings: {
      title: 'Settings',
      subtitle: 'Language preference, mobile PWA installation, connectivity, and account controls.',
      languageSectionTitle: 'Application Language',
      languageSectionDesc: 'Switch all menus, forms, validation messages, and reports instantly.',
      kannadaOption: 'ಕನ್ನಡ (Default)',
      englishOption: 'English',
      languageSyncedNote: 'Your preferred language is automatically saved to your employee profile when signed in.',
      pwaSectionTitle: 'Install Mobile App (PWA)',
      pwaSectionDesc: 'Add this platform to your phone or desktop home screen for standalone app access.',
      pwaInstalledStatus: 'Installed and running in standalone app mode.',
      pwaBrowserStatus: 'Running in web browser. Install to your home screen for quick daily access.',
      pwaInstallButton: 'Install App',
      pwaIosButton: 'Install on iPhone / iPad',
      pwaIosModalTitle: 'Install on iPhone / iPad',
      pwaIosStep1: '1. Tap the Share button in the Safari toolbar.',
      pwaIosStep2: '2. Scroll down and tap "Add to Home Screen".',
      pwaManualHint: 'You can also install anytime via your browser menu ("Install App" or "Add to Home Screen").',
      close: 'Close',
      connectivityTitle: 'Connectivity & Cache Privacy',
      onlineStatus: 'Online — Cloud sync active',
      offlineStatus: 'Offline — Static app shell only',
      offlineCachePrivacyNote:
        'Privacy Guarantee: Only static app shell files and Kannada/English fonts are cached offline. Private employee records are never stored in public service worker caches.',
      accountSectionTitle: 'Account Session',
      accountSectionDesc: 'Current authentication session status.',
      signedInAs: 'Signed in as',
      guestSessionActive: 'Active Guest Session',
    },
    placeholder: {
      statusLabel: 'Scheduled Module',
      awaitingPdfLabel: 'Awaiting PDF Format',
      awaitingPdfHeading: 'Waiting for your official Annual Salary Sheet PDF',
      awaitingPdfBody:
        'Per your instruction, we have paused building the salary calculation table until you upload your official PDF format. Once uploaded, we will build the exact columns and dynamic formulas matching it.',
      honestyHeading: 'This module is scheduled for verified implementation',
      honestyBody:
        'Accuracy and official compliance for Karnataka Government Employees come first. Rather than displaying unverified formulas or placeholder tax numbers, this module will be activated only after full verification and testing.',
      plannedCapabilitiesTitle: 'Confirmed Capabilities for This Module',
      backToDashboard: 'Back to Dashboard',
      activeFyContext: 'Active Financial Year',
      verificationStandardTitle: 'Verification & Format Commitment',
    },
    offline: {
      bannerText: 'Offline Mode — No internet connection.',
      syncNotice: 'Online connectivity is required to save profile changes or load live cloud records.',
    },
    notificationsDrawer: {
      title: 'Notifications',
      subtitle: 'Official announcements and updates',
      emptyTitle: 'No active notifications',
      emptyDesc: 'Verified announcements published by administrators will appear here.',
      close: 'Close',
    },
    errorBoundary: {
      title: 'Something went wrong',
      description: 'An unexpected error interrupted the display. Please reload the page to recover safely.',
      reloadButton: 'Reload Application',
    },
  },
};
