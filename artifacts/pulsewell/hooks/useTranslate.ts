/**
 * useTranslate — returns a `t(key)` function bound to the user's current locale.
 *
 * Usage:
 *   const t = useTranslate();
 *   <Text>{t('home_add_reading')}</Text>
 *
 * On locale change the entire tree re-renders because PulseWellContext state updates.
 */
import { useCallback } from 'react';
import { usePulseWell } from '@/context/PulseWellContext';
import { translate, type TranslationKey } from '@/lib/i18n';

export function useTranslate() {
  const { preferences } = usePulseWell();
  const locale = preferences.locale;
  return useCallback((key: TranslationKey) => translate(locale, key), [locale]);
}
