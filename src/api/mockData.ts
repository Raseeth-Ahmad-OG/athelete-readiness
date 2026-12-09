import type { Athlete, DailyLoad, Position, TrainingStatus } from '../domain/types';

/**
 * Deterministic mock data. A seeded random generator means every reload
 * (and every test run) produces the same squad, which keeps demos and
 * screenshots reproducible.
 */
function mulberry32(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const NAMES = [
  'Aarav Mehta', 'Lucas Moreau', 'Kenji Watanabe', 'Mateo Silva', 'Ethan Clarke',
  'Rohan Iyer', 'Noah Fischer', 'Kwame Mensah', 'Diego Ramírez', 'Liam O’Connor',
  'Arjun Nair', 'Yusuf Demir', 'Oliver Grant', 'Tomás Herrera', 'Samuel Okafor',
  'Kabir Singh', 'Felix Wagner', 'Hugo Laurent', 'Daniel Kim', 'Ibrahim Diallo',
  'Vikram Rao', 'Leo Rossi', 'Marcus Webb', 'Adrián Castro',
];

const POSITIONS: Position[] = ['GK', 'GK', 'DEF', 'DEF', 'DEF', 'DEF', 'DEF', 'DEF', 'MID', 'MID', 'MID', 'MID', 'MID', 'MID', 'MID', 'FWD', 'FWD', 'FWD', 'FWD', 'FWD', 'DEF', 'MID', 'FWD', 'MID'];

/** How the last week compares with the athlete's normal load. */
type Profile = 'steady' | 'spike' | 'returning';

const DAYS = 42;

function isoDay(offsetFromToday: number): string {
  const d = new Date();
  d.setHours(12, 0, 0, 0);
  d.setDate(d.getDate() + offsetFromToday);
  return d.toISOString().slice(0, 10);
}

function buildLoads(rand: () => number, profile: Profile): DailyLoad[] {
  const base = 380 + rand() * 160; // typical daily sRPE load for this athlete
  return Array.from({ length: DAYS }, (_, i) => {
    const daysAgo = DAYS - 1 - i;
    const weekday = new Date(isoDay(-daysAgo)).getDay();
    const isRestDay = weekday === 0; // Sundays off
    let factor = 0.75 + rand() * 0.5;
    if (profile === 'spike' && daysAgo < 7) factor *= 1.6 + rand() * 0.4;
    if (profile === 'returning' && daysAgo < 14) factor *= daysAgo < 7 ? 0.35 : 0.1;
    return { date: isoDay(-daysAgo), load: isRestDay ? 0 : Math.round(base * factor) };
  });
}

export function createSquad(seed = 2026): Athlete[] {
  const rand = mulberry32(seed);
  return NAMES.map((name, i) => {
    const roll = rand();
    const profile: Profile = roll < 0.15 ? 'spike' : roll < 0.25 ? 'returning' : 'steady';
    const tiredRoll = rand();
    const tired = profile === 'spike' ? tiredRoll < 0.5 : tiredRoll < 0.12;
    const status: TrainingStatus = 'full';
    return {
      id: `ath-${String(i + 1).padStart(2, '0')}`,
      name,
      position: POSITIONS[i],
      age: 18 + Math.floor(rand() * 15),
      status,
      wellness: {
        sleepHours: Math.round((tired ? 5.5 + rand() * 1.5 : 6.5 + rand() * 2.5) * 2) / 2,
        soreness: tired ? 3 + Math.floor(rand() * 2) : 1 + Math.floor(rand() * 2.5),
        fatigue: tired ? 3 + Math.floor(rand() * 2) : 1 + Math.floor(rand() * 2),
      },
      loads: buildLoads(rand, profile),
      notes: [],
    };
  });
}
