import { Profile } from '@/src/types';

const BASE = 100;
const STEP = 50;

export function requiredXp(level: number) {
  return BASE + level * STEP;
}

export function grantXp(profile: Profile, gained: number) {
  let xp = profile.xp + gained;
  let level = profile.level;

  while (xp >= requiredXp(level)) {
    xp -= requiredXp(level);
    level += 1;
  }
  return { ...profile, level, xp };
}

export function updateStreak(profile: Profile, now: number) {
  const last = profile.lastActivity ? new Date(profile.lastActivity) : null;
  const today = new Date(now);
  const yesterday = new Date(now);
  yesterday.setDate(today.getDate() - 1);

  const isSameDay = last && isSameDayDate(last, today);
  const isYesterday = last && isSameDayDate(last, yesterday);
  const streak = isSameDay ? profile.streak : isYesterday ? profile.streak + 1 : 1;

  return { ...profile, streak, lastActivity: now };
}

function isSameDayDate(a: Date, b: Date) {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
}
