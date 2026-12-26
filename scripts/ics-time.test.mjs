import { test } from 'node:test';
import assert from 'node:assert/strict';
import { matchTimes } from '../lib/ics-time.mjs';

test('match times are floating local times, 90 minutes long', () => {
  assert.deepEqual(matchTimes('2026-11-22', '10:30'), { start: '20261122T103000', end: '20261122T120000' });
});

test('a late match ends on the next day', () => {
  assert.equal(matchTimes('2026-12-31', '23:30').end, '20270101T010000');
});

test('a missing or non-HH:MM time falls back to 10:00 instead of producing NaN', () => {
  assert.equal(matchTimes('2026-11-22', null).start, '20261122T100000');
  assert.equal(matchTimes('2026-11-22', 'TBC').start, '20261122T100000');
});
