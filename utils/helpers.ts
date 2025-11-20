
/**
 * Formats a date string (e.g., '2024-08-15') into a more readable format.
 * @param dateString The date string to format.
 * @returns A formatted date string (e.g., 'August 15, 2024').
 */
export const formatDate = (dateString: string): string => {
  const options: Intl.DateTimeFormatOptions = { year: 'numeric', month: 'long', day: 'numeric' };
  return new Date(dateString).toLocaleDateString(undefined, options);
};
