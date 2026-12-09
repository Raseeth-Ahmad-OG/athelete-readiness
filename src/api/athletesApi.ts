import type { Athlete, CoachNote, TrainingStatus } from '../domain/types';
import { createSquad } from './mockData';

/**
 * A fake REST API. Components never import this file directly; they go
 * through the hooks in src/hooks, so swapping this for real `fetch` calls
 * later touches only this one file.
 */

export class ApiError extends Error {
  readonly status: number;
  constructor(message: string, status: number) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

type FailTarget = 'list' | 'detail' | 'update';

export const mockConfig = {
  latencyMs: 600,
  /**
   * Force an endpoint to fail, to demo error states.
   * In the browser: add ?simulateError=list (or detail / update) to the URL.
   */
  failOn: new Set<FailTarget>(),
};

if (typeof window !== 'undefined') {
  const param = new URLSearchParams(window.location.search).get('simulateError');
  param?.split(',').forEach((t) => mockConfig.failOn.add(t as FailTarget));
}

let db: Athlete[] = createSquad();

/** Tests call this so every test starts from the same data. */
export function resetMockDb() {
  db = createSquad();
}

const wait = () => new Promise((resolve) => setTimeout(resolve, mockConfig.latencyMs));

// Return copies so callers can never mutate the "server" by accident.
const clone = <T>(value: T): T => structuredClone(value);

async function maybeFail(target: FailTarget) {
  await wait();
  if (mockConfig.failOn.has(target)) {
    throw new ApiError('The training server did not respond. Please try again.', 503);
  }
}

export async function fetchAthletes(): Promise<Athlete[]> {
  await maybeFail('list');
  return clone(db);
}

export async function fetchAthlete(id: string): Promise<Athlete> {
  await maybeFail('detail');
  const athlete = db.find((a) => a.id === id);
  if (!athlete) throw new ApiError('Athlete not found.', 404);
  return clone(athlete);
}

export interface UpdateStatusInput {
  id: string;
  status: TrainingStatus;
  note: string;
}

export async function updateAthleteStatus({ id, status, note }: UpdateStatusInput): Promise<Athlete> {
  await maybeFail('update');
  const athlete = db.find((a) => a.id === id);
  if (!athlete) throw new ApiError('Athlete not found.', 404);

  const entry: CoachNote = {
    id: `note-${Date.now()}`,
    createdAt: new Date().toISOString(),
    status,
    text: note.trim(),
  };
  const updated: Athlete = { ...athlete, status, notes: [entry, ...athlete.notes] };
  db = db.map((a) => (a.id === id ? updated : a));
  return clone(updated);
}
