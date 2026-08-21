import { Patient, User, WhatsAppConfig, WhatsAppLog } from '../types';
import { getISTDateString } from './dateUtils';

const PATIENTS_STORAGE_KEY = 'divya_shala_patients_v1';
const USER_STORAGE_KEY = 'divya_shala_current_user';
const TOKEN_SEQ_KEY = 'divya_shala_token_seq';
const WA_CONFIG_KEY = 'divya_shala_wa_config';
const WA_LOGS_KEY = 'divya_shala_wa_logs';

export const DEFAULT_DOCTOR: User = {
  id: 'usr_doc_1',
  email: 'punam@divyashala.med',
  name: 'Dr. Punam Singh',
  role: 'ADMIN',
  isVerified: true,
  avatar: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=150&auto=format&fit=crop&q=80',
  phoneNumber: '8797101274'
};

export const DEFAULT_RECEPTIONIST: User = {
  id: 'usr_rec_1',
  email: 'reception@divyashala.med',
  name: 'Anjali Sharma (Receptionist)',
  role: 'RECEPTIONIST',
  isVerified: true,
  avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80',
  phoneNumber: '9876543210'
};

const INITIAL_PATIENTS: Patient[] = [];

export const DEFAULT_WA_CONFIG: WhatsAppConfig = {
  doctorPhoneNumber: '8797101274',
  apiToken: '',
  phoneNumberId: '',
  autoSendOnRegister: true,
  useMetaCloudApi: true
};

// API and Storage helper functions

export async function fetchServerPatients(): Promise<Patient[]> {
  try {
    const res = await fetch('/api/patients');
    if (!res.ok) {
      return getStoredPatients();
    }
    const contentType = res.headers.get('content-type');
    if (!contentType || !contentType.includes('application/json')) {
      return getStoredPatients();
    }
    const json = await res.json();
    if (json && json.success && Array.isArray(json.data)) {
      return json.data;
    }
  } catch (err) {
    // Return cached patients silently if network is offline or rate limited
  }
  return getStoredPatients();
}

export async function createServerPatient(patient: Partial<Patient>): Promise<Patient | null> {
  try {
    const res = await fetch('/api/patients', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(patient)
    });
    if (!res.ok) return null;
    const contentType = res.headers.get('content-type');
    if (!contentType || !contentType.includes('application/json')) return null;
    const json = await res.json();
    if (json && json.success && json.patient) {
      return json.patient;
    }
  } catch (err) {
    console.error('Error creating patient on server database', err);
  }
  return null;
}

export async function updateServerPatient(id: string, updates: Partial<Patient>): Promise<Patient | null> {
  try {
    const res = await fetch(`/api/patients/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updates)
    });
    if (!res.ok) return null;
    const contentType = res.headers.get('content-type');
    if (!contentType || !contentType.includes('application/json')) return null;
    const json = await res.json();
    if (json && json.success && json.patient) {
      return json.patient;
    }
  } catch (err) {
    console.error('Error updating patient on server database', err);
  }
  return null;
}

export async function deleteServerPatient(id: string): Promise<boolean> {
  try {
    const res = await fetch(`/api/patients/${id}`, {
      method: 'DELETE'
    });
    if (!res.ok) return false;
    const contentType = res.headers.get('content-type');
    if (!contentType || !contentType.includes('application/json')) return false;
    const json = await res.json();
    return !!(json && json.success);
  } catch (err) {
    console.error('Error deleting patient on server database', err);
    return false;
  }
}

export async function fetchNextTokenNumber(): Promise<string> {
  try {
    const res = await fetch('/api/patients/next-token');
    if (!res.ok) return getNextTokenNumber();
    const contentType = res.headers.get('content-type');
    if (!contentType || !contentType.includes('application/json')) return getNextTokenNumber();
    const json = await res.json();
    if (json && json.success && json.nextToken) {
      return json.nextToken;
    }
  } catch (err) {
    // Return offline generated token on fetch failure or rate limit
  }
  return getNextTokenNumber();
}

export function getStoredPatients(): Patient[] {
  try {
    const raw = localStorage.getItem(PATIENTS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed.filter((p) => p && typeof p === 'object' && p.id);
    }
  } catch (err) {
    console.error('Error reading patients from local storage', err);
  }
  return [];
}

export function saveStoredPatients(patients: Patient[]): void {
  try {
    if (Array.isArray(patients)) {
      const validPatients = patients.filter((p) => p && typeof p === 'object' && p.id);
      localStorage.setItem(PATIENTS_STORAGE_KEY, JSON.stringify(validPatients));
    }
  } catch (err) {
    console.error('Error saving patients to local storage', err);
  }
}

export function getNextTokenNumber(): string {
  try {
    const patients = getStoredPatients();
    const todayIST = getISTDateString();
    const todayPatients = patients.filter((p) => p && p.visitDate === todayIST);
    let maxNum = 0;
    for (const p of todayPatients) {
      if (p && p.tokenNumber && typeof p.tokenNumber === 'string' && p.tokenNumber.startsWith('A')) {
        const num = parseInt(p.tokenNumber.substring(1), 10);
        if (!isNaN(num) && num > maxNum) {
          maxNum = num;
        }
      }
    }
    const nextNum = maxNum + 1;
    return `A${nextNum.toString().padStart(3, '0')}`;
  } catch (err) {
    return 'A001';
  }
}

export function peekNextTokenNumber(): string {
  return getNextTokenNumber();
}

export function getStoredUser(): User | null {
  try {
    const raw = localStorage.getItem(USER_STORAGE_KEY);
    if (!raw) {
      // Default auto-login as Dr. Punam Singh for immediate smooth preview
      localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(DEFAULT_DOCTOR));
      return DEFAULT_DOCTOR;
    }
    return JSON.parse(raw);
  } catch (err) {
    return DEFAULT_DOCTOR;
  }
}

export function saveStoredUser(user: User | null): void {
  try {
    if (user) {
      localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user));
    } else {
      localStorage.removeItem(USER_STORAGE_KEY);
    }
  } catch (err) {
    console.error('Error saving user state', err);
  }
}

export function getStoredWhatsAppConfig(): WhatsAppConfig {
  try {
    const raw = localStorage.getItem(WA_CONFIG_KEY);
    if (!raw) return DEFAULT_WA_CONFIG;
    return { ...DEFAULT_WA_CONFIG, ...JSON.parse(raw) };
  } catch (err) {
    return DEFAULT_WA_CONFIG;
  }
}

export function saveWhatsAppConfig(config: WhatsAppConfig): void {
  try {
    localStorage.setItem(WA_CONFIG_KEY, JSON.stringify(config));
  } catch (err) {
    console.error('Error saving WA config', err);
  }
}

export function getStoredWhatsAppLogs(): WhatsAppLog[] {
  try {
    const raw = localStorage.getItem(WA_LOGS_KEY);
    if (!raw) return [];
    return JSON.parse(raw);
  } catch (err) {
    return [];
  }
}

export function addWhatsAppLog(log: WhatsAppLog): void {
  try {
    const current = getStoredWhatsAppLogs();
    const updated = [log, ...current].slice(0, 50); // Keep last 50
    localStorage.setItem(WA_LOGS_KEY, JSON.stringify(updated));
  } catch (err) {
    console.error('Error adding WA log', err);
  }
}

export function getStoredDarkMode(): boolean {
  try {
    const raw = localStorage.getItem('divya_shala_dark_mode');
    if (raw !== null) return JSON.parse(raw);
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
  } catch (err) {
    return false;
  }
}

export function saveStoredDarkMode(isDark: boolean): void {
  try {
    localStorage.setItem('divya_shala_dark_mode', JSON.stringify(isDark));
  } catch (err) {
    console.error('Error saving dark mode preference', err);
  }
}

