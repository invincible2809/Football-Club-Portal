import { test } from 'node:test';
import assert from 'node:assert/strict';
import { schoolYear, ageGroupFor, seasonStartYear } from '../lib/age.mjs';

test('1 September cut-off', () => {
  assert.equal(schoolYear('2018-09-01', 2026), 3);
  assert.equal(schoolYear('2019-08-31', 2026), 3);
  assert.equal(schoolYear('2019-09-01', 2026), 2);
  assert.equal(ageGroupFor(schoolYear('2019-03-10', 2026)), 'U8');
  assert.equal(schoolYear('2020-12-01', 2026), 1);
  assert.equal(schoolYear('2021-10-01', 2026), 0);
});

test('season rolls over in September', () => {
  assert.equal(seasonStartYear(new Date('2026-12-15')), 2026);
  assert.equal(seasonStartYear(new Date('2027-08-31')), 2026);
  assert.equal(seasonStartYear(new Date('2027-09-01')), 2027);
});
