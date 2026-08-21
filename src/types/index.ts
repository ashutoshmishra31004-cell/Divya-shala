export type UserRole = 'ADMIN' | 'RECEPTIONIST';

export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  isVerified: boolean;
  avatar?: string;
  phoneNumber?: string;
}

export type PatientStatus = 'PENDING' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED';

export type Gender = 'Male' | 'Female' | 'Other';

export type BloodGroup = 'A+' | 'A-' | 'B+' | 'B-' | 'AB+' | 'AB-' | 'O+' | 'O-';

export interface Vitals {
  bp?: string;
  pulse?: string;
  weight?: string;
  temp?: string;
}

export interface MedicalHistoryItem {
  id: string;
  date: string;
  diagnosis: string;
  symptoms?: string;
  prescription: string;
  doctor: string;
  notes?: string;
}

export interface Patient {
  id: string;
  tokenNumber: string; // e.g. A001
  patientName: string;
  age: number;
  gender: Gender;
  phoneNumber: string;
  address: string;
  disease: string;
  symptoms: string;
  bloodGroup: BloodGroup;
  emergencyContact: string;
  visitDate: string; // ISO date string or YYYY-MM-DD
  doctorName: string; // Defaults to Dr. Punam Singh
  status: PatientStatus;
  createdAt: string;
  updatedAt: string;
  notes?: string;
  vitals?: Vitals;
  medicines?: { name: string; dosage: string; duration: string }[];
  history?: MedicalHistoryItem[];
}

export interface PatientFilterOptions {
  searchQuery: string;
  status: PatientStatus | 'ALL';
  gender: Gender | 'ALL';
  bloodGroup: BloodGroup | 'ALL';
  dateRange: 'ALL' | 'TODAY' | 'THIS_WEEK' | 'THIS_MONTH';
}

export interface WhatsAppConfig {
  doctorPhoneNumber: string;
  apiToken: string;
  phoneNumberId: string;
  autoSendOnRegister: boolean;
  useMetaCloudApi: boolean;
}

export interface WhatsAppLog {
  id: string;
  patientId: string;
  patientName: string;
  tokenNumber: string;
  recipientPhone: string;
  message: string;
  timestamp: string;
  status: 'SENT' | 'SIMULATED' | 'FAILED';
  apiResponse?: string;
}

export interface AppStats {
  todayPatients: number;
  pendingPatients: number;
  completedPatients: number;
  totalPatients: number;
  monthlyPatients: number;
  estimatedRevenue: number;
}
