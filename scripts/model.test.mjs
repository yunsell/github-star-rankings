import assert from 'node:assert/strict';
import { test } from 'node:test';
import { hallHighlights, hallLimit, rankings, weekBefore, weekOf } from '../docs/model.mjs';
import { rankMovement, rankingRows } from '../docs/rows.mjs';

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
  topCount: 3,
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
  const first = rankings(current);
  assert.deepEqual(first.weekly, []);
  assert.ok(first.hall.every(repo => repo.rankChange === null));
  const result = rankings(current, { ...prior, week: '2026-12-21' });
  assert.deepEqual(result.weekly, []);
  assert.ok(result.total.every(repo => repo.change === null));
  assert.ok(result.hall.every(repo => repo.rankChange === null));
});

test('uses the 30 highest total-star counts without changing the full ranking', () => {
  const repositories = Array.from({ length: 35 }, (_, i) => ({ id: i + 1, stars: i * 100 }));
  const result = rankings({ ...current, topCount: 34, repositories });
  assert.equal(hallLimit, 30);
  assert.equal(result.hall.length, hallLimit);
  assert.equal(result.total.length, 34);
  assert.deepEqual(result.hall.map(repo => repo.id), result.total.slice(0, 30).map(repo => repo.id));
  assert.equal(result.hall[0].id, 34);
});

test('compares Hall of Fame positions by ID and marks a new top-30 entry', () => {
  const previousRepositories = Array.from({ length: 31 }, (_, index) => ({
    id: index + 1,
    name: 'owner/project-' + (index + 1),
    stars: 1000 - index * 10,
  }));
  const nextStars = new Map([[2, 1003], [3, 1005], [31, 955]]);
  const currentRepositories = previousRepositories.map(repo => ({
    ...repo,
    name: repo.id === 3 ? 'owner/renamed' : repo.name,
    stars: nextStars.get(repo.id) ?? repo.stars,
  }));
  const snapshots = [
    { ...current, topCount: 31, repositories: currentRepositories },
    { ...prior, topCount: 31, repositories: previousRepositories },
  ];
  const { hall, weekly } = rankings(...snapshots);
  assert.deepEqual(hall.slice(0, 6).map(repo => [repo.id, repo.rankChange]), [
    [3, 2], [2, 0], [1, -2], [4, 0], [5, 0], [31, 'new'],
  ]);
  assert.equal(weekly.find(repo => repo.id === 31).change, 255);
});

test('formats rank movement in both languages', () => {
  assert.equal(rankMovement(2, 'en').text, '▲2');
  assert.equal(rankMovement(-1, 'ko').text, '▼1');
  assert.equal(rankMovement(0, 'ko').text, '—');
  assert.equal(rankMovement('new', 'en').text, 'NEW');
  assert.equal(rankMovement('new', 'ko').text, '신규');
  assert.equal(rankMovement(null, 'en'), null);
});

test('summarizes tied top risers and every new entry with their current ranks', () => {
  const highlights = hallHighlights([
    { name: 'owner/first', rankChange: 4 },
    { name: 'owner/entrant', rankChange: 'new' },
    { name: 'owner/tied', rankChange: 4 },
    { name: 'owner/smaller-rise', rankChange: 1 },
    { name: 'owner/steady', rankChange: 0 },
    { name: 'owner/newcomer', rankChange: 'new' },
  ]);
  assert.equal(highlights.rise, 4);
  assert.deepEqual(highlights.climbers.map(repo => repo.rank), [1, 3]);
  assert.deepEqual(highlights.newcomers.map(repo => repo.rank), [2, 6]);
});

test('requires a baseline and supports weeks with no risers or newcomers', () => {
  assert.equal(hallHighlights([{ name: 'owner/project', rankChange: null }]), null);
  assert.deepEqual(hallHighlights([{ name: 'owner/project', rankChange: 0 }]), {
    rise: 0,
    climbers: [],
    newcomers: [],
  });
});

test('finds localized descriptions and keeps the original rank in filtered results', () => {
  const repositories = [
    { id: 35, name: 'owner/project', stars: 200, change: null },
    { id: 2325298, name: 'torvalds/linux', language: 'C', stars: 150, change: null },
  ];
  const rows = rankingRows(repositories, 'ko', { hall: true, query: '커널' });
  assert.equal(rows.length, 1);
  assert.match(rows[0], /class="silver"/);
  assert.match(rows[0], /<td class="rank"><span class="rank-number">2<\/span>/);
  assert.match(rows[0], /Linux 커널의 소스 코드 저장소/);
});

test('escapes the public description when used as a fallback', () => {
  const [row] = rankingRows([
    { id: 35, name: 'owner/project', description: '<tool> & guide', stars: 100, change: null },
  ], 'en');
  assert.match(row, /&lt;tool&gt; &amp; guide/);
  assert.doesNotMatch(row, /<tool>/);
});
