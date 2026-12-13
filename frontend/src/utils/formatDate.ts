import type { TFunction } from 'i18next';

export const formatSavedAt = (timestamp: string, t: TFunction, locale?: string): string => {
  const date = new Date(timestamp);
  if (Number.isNaN(date.getTime())) return '';

  const diffMs = Date.now() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) return t('history.justNow');
  if (diffMins < 60) return t('history.minutesAgo', { count: diffMins });
  if (diffHours < 24) {
    return diffHours === 1
      ? t('history.hoursAgo', { count: diffHours })
      : t('history.hoursAgoPlural', { count: diffHours });
  }
  if (diffDays < 7) {
    return diffDays === 1
      ? t('history.daysAgo', { count: diffDays })
      : t('history.daysAgoPlural', { count: diffDays });
  }
  return date.toLocaleDateString(locale);
};
