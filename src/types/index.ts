import type { Timestamp } from 'firebase/firestore';

export type Language = 'kn' | 'en';

export type EmployeeCategory =
  | 'govt_teacher'
  | 'govt_employee'
  | 'other_eligible_staff';

export type UserRole = 'employee' | 'super_admin';

export type AuthMode =
  | 'loading'
  | 'unauthenticated'
  | 'needs_registration'
  | 'authenticated'
  | 'kgid'
  | 'guest';

export type ModuleId =
  | 'dashboard'
  | 'annual_salary'
  | 'income_tax'
  | 'form_16'
  | 'bulk_tax'
  | 'my_documents'
  | 'my_profile'
  | 'settings'
  | 'admin_dashboard';

export type ModuleGroup = 'overview' | 'tax_workspace' | 'account';

export interface UserProfile {
  uid: string;
  name: string;
  email: string;
  mobile?: string;
  kgidNo?: string;
  employeeCategory: EmployeeCategory;
  designation: string;
  department: string;
  district: string;
  taluk?: string;
  schoolOrOffice?: string;
  preferredLanguage: Language;
  role: UserRole;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface UserProfileInput {
  name: string;
  mobile: string;
  kgidNo?: string;
  employeeCategory: EmployeeCategory;
  designation: string;
  department: string;
  district: string;
  taluk: string;
  schoolOrOffice: string;
  preferredLanguage: Language;
}

export interface GovernmentOrder {
  id: string;
  title: string;
  department: string;
  orderNumber: string;
  orderDate: string;
  subject?: string;
  category: string;
  sourceUrl?: string;
  storagePath?: string;
  verificationStatus: 'verified' | 'draft' | 'archived';
  verifiedAt?: Timestamp;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface AppNotification {
  id: string;
  titleKn: string;
  titleEn: string;
  messageKn: string;
  messageEn: string;
  targetAudience: 'all' | 'govt_teacher' | 'govt_employee' | 'belagavi';
  isActive: boolean;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface FinancialYearOption {
  id: string;
  financialYear: string;
  assessmentYear: string;
  labelKn: string;
  labelEn: string;
}

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}
