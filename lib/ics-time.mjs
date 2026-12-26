/** Start and end of a match as floating local times ("20261122T103000"); a missing or non-HH:MM time counts as 10:00. */
export function matchTimes(date, time, minutes = 90) {
  const [y, m, d] = date.split('-').map(Number);
  const [hh, mm] = (/^\d{1,2}:\d{2}$/.test(time ?? '') ? time : '10:00').split(':').map(Number);
  const fmt = (dt) => dt.toISOString().slice(0, 19).replace(/[-:]/g, '');
  return { start: fmt(new Date(Date.UTC(y, m - 1, d, hh, mm))), end: fmt(new Date(Date.UTC(y, m - 1, d, hh, mm + minutes))) };
}
