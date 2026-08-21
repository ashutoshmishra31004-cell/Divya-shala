/**
 * Utility functions for India Standard Time (IST / Asia-Kolkata) date and time management.
 */

export function getISTDateString(): string {
  // Uses en-CA locale to produce YYYY-MM-DD in Asia/Kolkata timezone
  return new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });
}

export function getISTTimeString(): string {
  return new Date().toLocaleTimeString('en-IN', { 
    timeZone: 'Asia/Kolkata',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true
  });
}

export function formatISTDateTime(isoString?: string): string {
  if (!isoString) return 'N/A';
  try {
    const d = new Date(isoString);
    return d.toLocaleString('en-IN', {
      timeZone: 'Asia/Kolkata',
      dateStyle: 'medium',
      timeStyle: 'short'
    });
  } catch (err) {
    return isoString;
  }
}
