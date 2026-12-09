import { useCallback, useMemo } from 'react';
import { useSearchParams } from 'react-router';
import { DEFAULT_FILTERS, parseFilters, type RosterFilters } from '../domain/filters';

const KEYS = Object.keys(DEFAULT_FILTERS) as Array<keyof RosterFilters>;

/**
 * Filters live in the URL, not in component state:
 * - the view survives a refresh and the Back button from a detail page,
 * - a coach can share a link like "?risk=high&position=DEF".
 * Only non-default values are written, so URLs stay short.
 */
export function useRosterFilters() {
  const [params, setParams] = useSearchParams();

  const filters = useMemo(() => parseFilters(params), [params]);

  const setFilters = useCallback(
    (patch: Partial<RosterFilters>) => {
      setParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          for (const [key, value] of Object.entries(patch)) {
            if (value === DEFAULT_FILTERS[key as keyof RosterFilters]) next.delete(key);
            else next.set(key, String(value));
          }
          return next;
        },
        { replace: true }, // typing in search shouldn't flood browser history
      );
    },
    [setParams],
  );

  const resetFilters = useCallback(() => {
    setParams((prev) => {
      const next = new URLSearchParams(prev);
      KEYS.forEach((k) => next.delete(k));
      return next;
    }, { replace: true });
  }, [setParams]);

  const isFiltered = KEYS.some((k) => k !== 'sort' && k !== 'dir' && filters[k] !== DEFAULT_FILTERS[k]);

  return { filters, setFilters, resetFilters, isFiltered };
}
