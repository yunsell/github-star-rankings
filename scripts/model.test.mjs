import assert from 'node:assert/strict';
import { test } from 'node:test';
import { rankings, weekBefore, weekOf } from '../docs/model.mjs';

const current = {
  week: '2027-01-04',
  topCount: 3,
  repositories: [
    { id: 1, name: 'a/declined', stars: 200 },
    { id: 4, name: 'a/new', stars: 150 },
    { id: 3, name: 'a/renamed', stars: 150 },
    { id: 2, name: 'a/rising', stars: 100 },
  ],
};
const prior = {
  week: '2026-12-28',
  repositories: [
    { id: 1, name: 'a/declined', stars: 201 },
    { id: 2, name: 'a/rising', stars: 75 },
    { id: 3, name: 'old/renamed', stars: 140 },
    { id: 5, name: 'a/new', stars: 135 },
  ],
};

test('uses UTC Mondays across days and calendar years', () => {
  assert.equal(weekOf('2027-01-03T23:59:59Z'), '2026-12-28');
  assert.equal(weekOf('2027-01-04T00:00:00Z'), '2027-01-04');
  assert.equal(weekBefore('2027-01-04'), '2026-12-28');
});

test('keeps the total rank separate and measures weekly change by repository ID', () => {
  const result = rankings(current, prior);
  assert.deepEqual(result.total.map(repo => [repo.id, repo.change]), [[1, -1], [3, 10], [4, null]]);
  assert.deepEqual(result.weekly.map(repo => [repo.id, repo.change]), [[2, 25], [3, 10], [1, -1]]);
});

test('waits for a consecutive snapshot before reporting weekly changes', () => {
  assert.deepEqual(rankings(current).weekly, []);
  const result = rankings(current, { ...prior, week: '2026-12-21' });
  assert.deepEqual(result.weekly, []);
  assert.ok(result.total.every(repo => repo.change === null));
});
