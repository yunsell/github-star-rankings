import { readFile, writeFile } from 'node:fs/promises';
import { setTimeout } from 'node:timers/promises';
import { compareStars, globalLimit, recentDays, recentLimit, recentMinimumStars, repositoryName, weekOf } from '../docs/model.mjs';

const directory = new URL('../docs/data/', import.meta.url);
const indexFile = new URL('index.json', directory);
const now = new Date();
const week = weekOf(now);
const token = process.env.GITHUB_TOKEN;
const headers = {
  Accept: 'application/vnd.github+json',
  'User-Agent': 'yunsell-github-star-rankings',
  'X-GitHub-Api-Version': '2026-03-10',
  ...(token ? { Authorization: 'Bearer ' + token } : {}),
};

function shortDescription(value) {
  const text = value?.replace(/https?:\/\/\S+/gu, '').replace(/\s+/gu, ' ').trim();
  if (!text) return null;
  const characters = Array.from(text);
  if (characters.length <= 140) return text;
  return characters.slice(0, 139).join('').trimEnd() + '…';
}

async function search(query, limit) {
  const url = new URL('https://api.github.com/search/repositories');
  url.search = new URLSearchParams({
    q: query, sort: 'stars', order: 'desc', per_page: limit,
  });

  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const response = await fetch(url, { headers, signal: AbortSignal.timeout(30_000) });
      if (!response.ok) {
        throw new Error('GitHub repository search returned HTTP ' + response.status);
      }
      const results = await response.json();
      const expected = Math.min(results.total_count, limit);
      if (results.incomplete_results !== false || !Array.isArray(results.items)
          || !Number.isSafeInteger(expected) || results.items.length !== expected) {
        throw new Error('GitHub returned an incomplete repository search.');
      }

      return results.items.map(item => {
        if (item.private !== false || item.fork !== false || !repositoryName.test(item.full_name)
            || !Number.isSafeInteger(item.id) || item.id <= 0
            || !Number.isSafeInteger(item.stargazers_count) || item.stargazers_count < 0
            || (typeof item.language !== 'string' && item.language !== null)
            || (typeof item.description !== 'string' && item.description !== null)) {
          throw new Error('GitHub returned an invalid repository.');
        }
        return {
          id: item.id, name: item.full_name, stars: item.stargazers_count, language: item.language,
          description: shortDescription(item.description),
        };
      });
    } catch (error) {
      if (attempt === 2) throw error;
      await setTimeout((attempt + 1) * 5_000);
    }
  }
}

const index = JSON.parse(await readFile(indexFile, 'utf8'));
if (index.weeks.some(entry => entry.week === week)) {
  console.log('A snapshot already exists for the week of ' + week + '.');
} else {
  const cutoff = new Date(now);
  cutoff.setUTCDate(cutoff.getUTCDate() - (recentDays - 1));
  const top = await search('is:public stars:>=1000', globalLimit);
  const recent = await search('is:public stars:>=' + recentMinimumStars
    + ' created:>=' + cutoff.toISOString().slice(0, 10), recentLimit);

  const repositories = new Map();
  for (const repo of [...top.sort(compareStars), ...recent.sort(compareStars)]) {
    if (!repositories.has(repo.id)) repositories.set(repo.id, repo);
  }
  if (top.length !== globalLimit || new Set(top.map(repo => repo.id)).size !== globalLimit) {
    throw new Error('The global search must return a full set of unique repositories.');
  }

  const collectedAt = now.toISOString();
  const snapshot = { week, collectedAt, topCount: top.length, repositories: [...repositories.values()] };
  const json = value => JSON.stringify(value, null, 2) + '\n';
  await writeFile(new URL(week + '.json', directory), json(snapshot));
  index.weeks.push({ week, collectedAt });
  index.weeks.sort((a, b) => b.week.localeCompare(a.week));
  await writeFile(indexFile, json(index));
  console.log('Collected ' + repositories.size + ' public repositories on ' + collectedAt + '.');
}
