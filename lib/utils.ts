/**
 * Utility functions for the tutor dashboard
 */

/**
 * Formats an ISO date string into a human-readable format
 * @param dateString - ISO 8601 date string (e.g., "2025-04-24T16:30:00.000Z")
 * @returns Formatted date string (e.g., "Apr 24, 2025")
 * @example
 * ```ts
 * formatDate("2025-04-24T16:30:00.000Z") // "Apr 24, 2025"
 * ```
 */
export function formatDate(dateString: string): string {
  return new Date(dateString).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}
