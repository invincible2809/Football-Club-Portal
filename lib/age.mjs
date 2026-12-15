/**
 * School year and FA age group for a date of birth. Both use the 1 September cut-off:
 * in the 2026/27 season, children born 1 Sep 2018 – 31 Aug 2019 are Year 3 and play U8.
 */

/** @param {Date} [today] */
export function seasonStartYear(today = new Date()) {
  return today.getMonth() >= 8 ? today.getFullYear() : today.getFullYear() - 1; // September = month 8
}

/** @param {string} dob YYYY-MM-DD @param {number} [season] @returns {number} 0 = Reception */
export function schoolYear(dob, season = seasonStartYear()) {
  const [y, m] = dob.split('-').map(Number);
  const academicBirthYear = m >= 9 ? y : y - 1;
  return season - academicBirthYear - 5;
}

/** @param {number} year */
export const ageGroupFor = (year) => `U${year + 5}`;
/** @param {number} year */
export const yearLabel = (year) => (year === 0 ? 'Reception' : year < 0 ? 'Nursery or younger' : `Year ${year}`);
/** @param {number} [season] */
export const seasonLabel = (season = seasonStartYear()) => `${season}/${String(season + 1).slice(2)}`;
