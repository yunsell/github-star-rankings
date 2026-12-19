const weekMs = 7 * 24 * 60 * 60 * 1000;

export const globalLimit = 100;
export const hallLimit = 30;
export const recentDays = 30;
export const recentLimit = 100;
export const recentMinimumStars = 10;
export const repositoryName = /^[A-Za-z0-9-]+\/[A-Za-z0-9_.-]+$/;

export function weekOf(timestamp) {
  const date = new Date(timestamp);
  date.setUTCHours(0, 0, 0, 0);
  date.setUTCDate(date.getUTCDate() - (date.getUTCDay() + 6) % 7);
  return date.toISOString().slice(0, 10);
}

export function weekBefore(week) {
  return new Date(Date.parse(week) - weekMs).toISOString().slice(0, 10);
}

export function compareStars(a, b) {
  return b.stars - a.stars || a.id - b.id;
}

export function rankings(current, previous) {
  const prior = previous?.week === weekBefore(current.week) ? previous : null;
  const baseline = new Map(prior?.repositories.map(repo => [repo.id, repo.stars]));
  const measured = current.repositories.map(repo => ({
    ...repo,
    change: baseline.has(repo.id) ? repo.stars - baseline.get(repo.id) : null,
  }));

  const total = measured.slice(0, current.topCount).sort(compareStars);
  const priorHall = prior?.repositories.slice(0, prior.topCount).sort(compareStars).slice(0, hallLimit) ?? [];
  const priorRanks = new Map(priorHall.map((repo, index) => [repo.id, index + 1]));
  const hall = total.slice(0, hallLimit).map((repo, index) => {
    let rankChange = null;
    if (prior) {
      const priorRank = priorRanks.get(repo.id);
      rankChange = priorRank === undefined ? 'new' : priorRank - (index + 1);
    }
    return { ...repo, rankChange };
  });

  return {
    hall,
    total,
    weekly: measured.filter(repo => repo.change !== null)
      .sort((a, b) => b.change - a.change || compareStars(a, b)),
  };
}

export function hallHighlights(hall) {
  if (hall.every(repo => repo.rankChange == null)) return null;
  const ranked = hall.map(({ name, rankChange }, index) => ({ name, rankChange, rank: index + 1 }));
  const risers = ranked.filter(repo => typeof repo.rankChange === 'number' && repo.rankChange > 0);
  const rise = Math.max(0, ...risers.map(repo => repo.rankChange));
  return {
    rise,
    climbers: risers.filter(repo => repo.rankChange === rise),
    newcomers: ranked.filter(repo => repo.rankChange === 'new'),
  };
}

export function describeDate(timestamp, locale) {
  return new Intl.DateTimeFormat(locale, {
    day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC',
  }).format(new Date(timestamp));
}

export function formatChange(change, locale) {
  return change === null ? '—' : new Intl.NumberFormat(locale, { signDisplay: 'exceptZero' }).format(change);
}
