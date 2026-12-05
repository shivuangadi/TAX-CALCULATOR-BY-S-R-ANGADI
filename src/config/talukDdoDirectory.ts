export interface TalukDdoEntry {
  taluk: string;
  labelKn: string;
  employerName: string;
  employerAddress: string;
  employerPincode: string;
  deductorTan: string;
  ddoOfficerTitle: string;
  ddoFullDesignation: string;
  ddoPlace: string;
  ddoOfficerName?: string;
  ddoFatherName?: string;
}

const CUSTOM_TALUK_DDO_STORAGE_KEY = 'getc_taluk_ddo_custom_v1';

/**
 * Official Belagavi District Taluk-wise B.E.O. / DDO Office Directory with verified postal PIN codes.
 * Note: Individual treasury TAN numbers (e.g., BLRB...) are not publicly indexed and are left editable
 * so each taluk's official TAN can be entered once and saved locally as that taluk's default preset.
 */
export const DEFAULT_BELAGAVI_TALUK_DDO_DIRECTORY: TalukDdoEntry[] = [
  {
    taluk: 'Belagavi',
    labelKn: 'ಬೆಳಗಾವಿ ನಗರ (Belagavi City)',
    employerName: 'BLOCK EDUCATION OFFICER, BELAGAVI CITY',
    employerAddress: 'O/o The Block Education Officer (B.E.O.), Belagavi City Range, Dist: Belagavi, Karnataka',
    employerPincode: '590001',
    deductorTan: '',
    ddoOfficerTitle: 'B.E.O',
    ddoFullDesignation: 'BLOCK EDUCATION OFFICER, BELAGAVI CITY',
    ddoPlace: 'Belagavi',
  },
  {
    taluk: 'Belagavi Rural',
    labelKn: 'ಬೆಳಗಾವಿ ಗ್ರಾಮೀಣ (Belagavi Rural)',
    employerName: 'BLOCK EDUCATION OFFICER, BELAGAVI RURAL',
    employerAddress: 'O/o The Block Education Officer (B.E.O.), Belagavi Rural Range, Dist: Belagavi, Karnataka',
    employerPincode: '590001',
    deductorTan: '',
    ddoOfficerTitle: 'B.E.O',
    ddoFullDesignation: 'BLOCK EDUCATION OFFICER, BELAGAVI RURAL',
    ddoPlace: 'Belagavi',
  },
  {
    taluk: 'Athani',
    labelKn: 'ಅಥಣಿ (Athani)',
    employerName: 'BLOCK EDUCATION OFFICER, ATHANI',
    employerAddress: 'O/o The Block Education Officer (B.E.O.), Athani, Dist: Belagavi, Karnataka',
    employerPincode: '591304',
    deductorTan: '',
    ddoOfficerTitle: 'B.E.O',
    ddoFullDesignation: 'BLOCK EDUCATION OFFICER, ATHANI',
    ddoPlace: 'Athani',
  },
  {
    taluk: 'Bailhongal',
    labelKn: 'ಬೈಲಹೊಂಗಲ (Bailhongal)',
    employerName: 'BLOCK EDUCATION OFFICER, BAILHONGAL',
    employerAddress: 'O/o The Block Education Officer (B.E.O.), Bailhongal, Dist: Belagavi, Karnataka',
    employerPincode: '591102',
    deductorTan: '',
    ddoOfficerTitle: 'B.E.O',
    ddoFullDesignation: 'BLOCK EDUCATION OFFICER, BAILHONGAL',
    ddoPlace: 'Bailhongal',
  },
  {
    taluk: 'Chikkodi',
    labelKn: 'ಚಿಕ್ಕೋಡಿ (Chikkodi)',
    employerName: 'BLOCK EDUCATION OFFICER, CHIKKODI',
    employerAddress: 'O/o The Block Education Officer (B.E.O.), Chikkodi, Dist: Belagavi, Karnataka',
    employerPincode: '591201',
    deductorTan: '',
    ddoOfficerTitle: 'B.E.O',
    ddoFullDesignation: 'BLOCK EDUCATION OFFICER, CHIKKODI',
    ddoPlace: 'Chikkodi',
  },
  {
    taluk: 'Gokak',
    labelKn: 'ಗೋಕಾಕ (Gokak)',
    employerName: 'BLOCK EDUCATION OFFICER, GOKAK',
    employerAddress: 'O/o The Block Education Officer (B.E.O.), Gokak, Dist: Belagavi, Karnataka',
    employerPincode: '591307',
    deductorTan: '',
    ddoOfficerTitle: 'B.E.O',
    ddoFullDesignation: 'BLOCK EDUCATION OFFICER, GOKAK',
    ddoPlace: 'Gokak',
  },
  {
    taluk: 'Hukkeri',
    labelKn: 'ಹುಕ್ಕೇರಿ (Hukkeri)',
    employerName: 'BLOCK EDUCATION OFFICER, HUKKERI',
    employerAddress: 'O/o The Block Education Officer (B.E.O.), Hukkeri, Dist: Belagavi, Karnataka',
    employerPincode: '591309',
    deductorTan: '',
    ddoOfficerTitle: 'B.E.O',
    ddoFullDesignation: 'BLOCK EDUCATION OFFICER, HUKKERI',
    ddoPlace: 'Hukkeri',
  },
  {
    taluk: 'Kagwad',
    labelKn: 'ಕಾಗವಾಡ (Kagwad)',
    employerName: 'BLOCK EDUCATION OFFICER, KAGWAD',
    employerAddress: 'O/o The Block Education Officer (B.E.O.), Kagwad, Dist: Belagavi, Karnataka',
    employerPincode: '591223',
    deductorTan: '',
    ddoOfficerTitle: 'B.E.O',
    ddoFullDesignation: 'BLOCK EDUCATION OFFICER, KAGWAD',
    ddoPlace: 'Kagwad',
  },
  {
    taluk: 'Khanapur',
    labelKn: 'ಖಾನಾಪುರ (Khanapur)',
    employerName: 'BLOCK EDUCATION OFFICER, KHANAPUR',
    employerAddress: 'O/o The Block Education Officer (B.E.O.), Khanapur, Dist: Belagavi, Karnataka',
    employerPincode: '591302',
    deductorTan: '',
    ddoOfficerTitle: 'B.E.O',
    ddoFullDesignation: 'BLOCK EDUCATION OFFICER, KHANAPUR',
    ddoPlace: 'Khanapur',
  },
  {
    taluk: 'Kittur',
    labelKn: 'ಕಿತ್ತೂರು (Kittur)',
    employerName: 'BLOCK EDUCATION OFFICER, KITTUR',
    employerAddress: 'O/o The Block Education Officer (B.E.O.), Kittur, Dist: Belagavi, Karnataka',
    employerPincode: '591115',
    deductorTan: '',
    ddoOfficerTitle: 'B.E.O',
    ddoFullDesignation: 'BLOCK EDUCATION OFFICER, KITTUR',
    ddoPlace: 'Kittur',
  },
  {
    taluk: 'Mudalagi',
    labelKn: 'ಮೂಡಲಗಿ (Mudalagi)',
    employerName: 'BLOCK EDUCATION OFFICER, MUDALAGI',
    employerAddress: 'O/o The Block Education Officer (B.E.O.), Mudalagi, Dist: Belagavi, Karnataka',
    employerPincode: '591312',
    deductorTan: '',
    ddoOfficerTitle: 'B.E.O',
    ddoFullDesignation: 'BLOCK EDUCATION OFFICER, MUDALAGI',
    ddoPlace: 'Mudalagi',
  },
  {
    taluk: 'Nippani',
    labelKn: 'ನಿಪ್ಪಾಣಿ (Nippani)',
    employerName: 'BLOCK EDUCATION OFFICER, NIPPANI',
    employerAddress: 'O/o The Block Education Officer (B.E.O.), Nippani, Dist: Belagavi, Karnataka',
    employerPincode: '591237',
    deductorTan: '',
    ddoOfficerTitle: 'B.E.O',
    ddoFullDesignation: 'BLOCK EDUCATION OFFICER, NIPPANI',
    ddoPlace: 'Nippani',
  },
  {
    taluk: 'Raibag',
    labelKn: 'ರಾಯಬಾಗ (Raibag)',
    employerName: 'BLOCK EDUCATION OFFICER, RAIBAG',
    employerAddress: 'O/o The Block Education Officer (B.E.O.), Raibag, Dist: Belagavi, Karnataka',
    employerPincode: '591317',
    deductorTan: '',
    ddoOfficerTitle: 'B.E.O',
    ddoFullDesignation: 'BLOCK EDUCATION OFFICER, RAIBAG',
    ddoPlace: 'Raibag',
  },
  {
    taluk: 'Ramdurg',
    labelKn: 'ರಾಮದುರ್ಗ (Ramdurg)',
    employerName: 'BLOCK EDUCATION OFFICER, RAMDURG',
    employerAddress: 'O/o The Block Education Officer (B.E.O.), Ramdurg, Dist: Belagavi, Karnataka',
    employerPincode: '591123',
    deductorTan: '',
    ddoOfficerTitle: 'B.E.O',
    ddoFullDesignation: 'BLOCK EDUCATION OFFICER, RAMDURG',
    ddoPlace: 'Ramdurg',
  },
  {
    taluk: 'Savadatti',
    labelKn: 'ಸವದತ್ತಿ (Savadatti)',
    employerName: 'BLOCK EDUCATION OFFICER, SAVADATTI',
    employerAddress: 'O/o The Block Education Officer (B.E.O.), Savadatti, Dist: Belagavi, Karnataka',
    employerPincode: '591126',
    deductorTan: '',
    ddoOfficerTitle: 'B.E.O',
    ddoFullDesignation: 'BLOCK EDUCATION OFFICER, SAVADATTI',
    ddoPlace: 'Savadatti',
  },
  {
    taluk: 'Yaragatti',
    labelKn: 'ಯರಗಟ್ಟಿ (Yaragatti)',
    employerName: 'BLOCK EDUCATION OFFICER, YARAGATTI',
    employerAddress: 'O/o The Block Education Officer (B.E.O.), Yaragatti, Dist: Belagavi, Karnataka',
    employerPincode: '591129',
    deductorTan: '',
    ddoOfficerTitle: 'B.E.O',
    ddoFullDesignation: 'BLOCK EDUCATION OFFICER, YARAGATTI',
    ddoPlace: 'Yaragatti',
  },
];

function loadCustomTalukOverrides(): Record<string, Partial<TalukDdoEntry>> {
  try {
    const raw = localStorage.getItem(CUSTOM_TALUK_DDO_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? (parsed as Record<string, Partial<TalukDdoEntry>>) : {};
  } catch {
    return {};
  }
}

export function getTalukDdoDirectory(): TalukDdoEntry[] {
  const overrides = loadCustomTalukOverrides();
  return DEFAULT_BELAGAVI_TALUK_DDO_DIRECTORY.map((entry) => {
    const custom = overrides[entry.taluk];
    return custom ? { ...entry, ...custom, taluk: entry.taluk } : entry;
  });
}

export function getTalukDdoByName(talukName?: string | null): TalukDdoEntry | null {
  if (!talukName) return null;
  const clean = talukName.trim().toLowerCase();
  if (!clean) return null;
  const list = getTalukDdoDirectory();
  return (
    list.find(
      (item) =>
        item.taluk.toLowerCase() === clean ||
        item.ddoPlace.toLowerCase() === clean ||
        item.labelKn.toLowerCase().includes(clean),
    ) ?? null
  );
}

export function saveCustomTalukDdoOverride(
  taluk: string,
  values: Partial<
    Pick<
      TalukDdoEntry,
      | 'employerName'
      | 'employerAddress'
      | 'employerPincode'
      | 'deductorTan'
      | 'ddoOfficerTitle'
      | 'ddoFullDesignation'
      | 'ddoPlace'
      | 'ddoOfficerName'
      | 'ddoFatherName'
    >
  >,
): void {
  const cleanTaluk = taluk.trim();
  if (!cleanTaluk) return;
  try {
    const existing = loadCustomTalukOverrides();
    existing[cleanTaluk] = {
      ...(existing[cleanTaluk] ?? {}),
      ...values,
    };
    localStorage.setItem(CUSTOM_TALUK_DDO_STORAGE_KEY, JSON.stringify(existing));
  } catch {
    // Ignore storage quota errors
  }
}
