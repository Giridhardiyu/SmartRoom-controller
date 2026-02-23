import type { Meeting } from "./interfaces";
import { now } from "./handlers";

const toDate = (v: string | Date) => (v instanceof Date ? v : new Date(v));
const fmtTime = (d: number | Date) =>
  new Intl.DateTimeFormat([], { hour: 'numeric', minute: '2-digit' }).format(d);
const fmtRange = (s: string | Date, e: string | Date) => `${fmtTime(toDate(s))} - ${fmtTime(toDate(e))}`;
const isNowWithin = (s: string | Date, e: string | Date, n = now()) => toDate(s).getTime() <= n && n < toDate(e).getTime();

function filterToToday(meetings: Meeting[], tzNow = now()): Meeting[] {
    const startOfDay = new Date(tzNow);
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date(tzNow);
    endOfDay.setHours(23, 59, 59, 999);

    return meetings.filter(m => {
        const s = toDate(m.start);
        const e = toDate(m.end);
        return e >= startOfDay && s <= endOfDay;
    })
}

function normalizeMeetings(meetings: Meeting[] | { current?: Meeting, upcoming?: Meeting[] } | Meeting | undefined): Meeting[]{
  if (!meetings) return [];
  if (Array.isArray(meetings)) return meetings;
  if (typeof meetings === 'object') {
    if ('current' in meetings || 'upcoming' in meetings) {
      const out = [];
      if (meetings.current) out.push(meetings.current);
      if (Array.isArray(meetings.upcoming)) out.push(...meetings.upcoming);
      return out;
    }
    return [meetings as Meeting];
  }
  return [];
}

function sortByStart(meetings: Meeting[]): Meeting[]{
    return [...meetings].sort((a, b) => toDate(a.start).getTime() - toDate(b.start).getTime());
}

function splitByStatus(meetings: Meeting[], n = now()) {
  const past = [];
  const current = [];
  const future = [];
  for (const m of meetings) {
    const s = toDate(m.start).getTime(), e = toDate(m.end).getTime();
    if (e <= n) past.push(m);
    else if (s <= n && n < e) current.push(m);
    else future.push(m);
  }
  return { past, current, future };
}

export {toDate, fmtTime, fmtRange, isNowWithin, filterToToday, normalizeMeetings, sortByStart, splitByStatus }