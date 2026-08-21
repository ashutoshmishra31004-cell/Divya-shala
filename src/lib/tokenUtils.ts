import { Patient } from '../types';

/**
 * Parses numeric value from token string like "A001" -> 1, "A012" -> 12.
 */
export function parseTokenNumber(tokenNumber?: string | null): number {
  if (!tokenNumber || typeof tokenNumber !== 'string') return 999999;
  const match = tokenNumber.match(/\d+/);
  return match ? parseInt(match[0], 10) : 999999;
}

/**
 * Sorts patients strictly by their token number in ascending order (A001, A002, A003...).
 * Preserves token-wise sequence regardless of status changes or registration timestamps.
 */
export function sortPatientsByToken(patients: Patient[]): Patient[] {
  if (!Array.isArray(patients)) return [];
  const safeList = patients.filter((p): p is Patient => Boolean(p && typeof p === 'object'));
  return [...safeList].sort((a, b) => {
    const numA = parseTokenNumber(a?.tokenNumber);
    const numB = parseTokenNumber(b?.tokenNumber);
    if (numA !== numB) {
      return numA - numB;
    }
    return (a?.tokenNumber || '').localeCompare(b?.tokenNumber || '');
  });
}

