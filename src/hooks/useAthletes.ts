import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  fetchAthlete,
  fetchAthletes,
  updateAthleteStatus,
  type UpdateStatusInput,
} from '../api/athletesApi';
import { computeMetrics } from '../domain/metrics';
import type { Athlete, AthleteWithMetrics } from '../domain/types';

/** Query keys in one place, so invalidation can't drift out of sync. */
export const athleteKeys = {
  all: ['athletes'] as const,
  detail: (id: string) => ['athletes', id] as const,
};

const withMetrics = (a: Athlete): AthleteWithMetrics => ({ ...a, metrics: computeMetrics(a) });

/**
 * Server state lives in TanStack Query (caching, loading, errors, retries).
 * Metrics are derived with `select`, so they are recomputed from the source
 * data instead of being stored and going stale.
 */
export function useAthletes() {
  return useQuery({
    queryKey: athleteKeys.all,
    queryFn: fetchAthletes,
    select: (athletes) => athletes.map(withMetrics),
  });
}

export function useAthlete(id: string) {
  return useQuery({
    queryKey: athleteKeys.detail(id),
    queryFn: () => fetchAthlete(id),
    select: withMetrics,
  });
}

/**
 * Optimistic update: the coach sees the new status instantly. If the
 * server rejects it, we roll back to the snapshot and show the error.
 */
export function useUpdateStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: UpdateStatusInput) => updateAthleteStatus(input),

    onMutate: async ({ id, status }) => {
      await queryClient.cancelQueries({ queryKey: athleteKeys.all });
      const previousList = queryClient.getQueryData<Athlete[]>(athleteKeys.all);
      const previousDetail = queryClient.getQueryData<Athlete>(athleteKeys.detail(id));

      queryClient.setQueryData<Athlete[]>(athleteKeys.all, (list) =>
        list?.map((a) => (a.id === id ? { ...a, status } : a)),
      );
      queryClient.setQueryData<Athlete>(athleteKeys.detail(id), (a) => (a ? { ...a, status } : a));

      return { previousList, previousDetail };
    },

    onError: (_error, { id }, context) => {
      queryClient.setQueryData(athleteKeys.all, context?.previousList);
      queryClient.setQueryData(athleteKeys.detail(id), context?.previousDetail);
    },

    onSuccess: (updated) => {
      queryClient.setQueryData(athleteKeys.detail(updated.id), updated);
      queryClient.setQueryData<Athlete[]>(athleteKeys.all, (list) =>
        list?.map((a) => (a.id === updated.id ? updated : a)),
      );
    },
  });
}
