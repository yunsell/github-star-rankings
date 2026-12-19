import { copy } from './copy.mjs?v=3';
import { descriptionFor } from './descriptions.mjs';
import { formatChange } from './model.mjs?v=3';

const awards = ['gold', 'silver', 'bronze'];

export function escapeHtml(value) {
  return String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;').replaceAll('"', '&quot;');
}

export function rankMovement(change, lang) {
  if (change == null) return null;
  const strings = copy[lang];
  if (change === 'new') {
    return { text: strings.newEntry, label: strings.enteredHall, tone: 'new' };
  }
  if (change === 0) {
    return { text: '—', label: strings.sameRank, tone: 'same' };
  }
  const places = Math.abs(change);
  return change > 0
    ? { text: '▲' + places, label: strings.rankUp(places), tone: 'up' }
    : { text: '▼' + places, label: strings.rankDown(places), tone: 'down' };
}

export function hallSummaryContent(highlights, lang) {
  if (!highlights) return '';
  const strings = copy[lang];
  const rise = highlights.rise ? rankMovement(highlights.rise, lang) : null;
  const badge = rise ? `
          <span class="highlight-rise" aria-hidden="true">${rise.text}</span>
          <span class="sr-only">${escapeHtml(rise.label)}</span>` : '';
  const links = (repositories, empty) => {
    if (!repositories.length) return escapeHtml(empty);
    const items = repositories.map(repo => {
      const name = escapeHtml(repo.name);
      return `<li><a href="https://github.com/${name}">${name}</a>
              <small>${strings.placement(repo.rank)}</small></li>`;
    });
    return '<ul>' + items.join('\n') + '</ul>';
  };
  return `
        <div>
          <dt>${strings.biggestRise}${badge}</dt>
          <dd>${links(highlights.climbers, strings.noRankRise)}</dd>
        </div>
        <div>
          <dt>${strings.enteredHall}</dt>
          <dd>${links(highlights.newcomers, strings.noNewEntries)}</dd>
        </div>
      `;
}

export function rankingRows(repositories, lang, { hall = false, query = '' } = {}) {
  const number = new Intl.NumberFormat(lang);
  return repositories.flatMap((repo, index) => {
    const description = descriptionFor(repo, lang);
    const searchable = [repo.name, repo.language, description].join(' ').toLocaleLowerCase(lang);
    if (query && !searchable.includes(query)) return [];
    const name = escapeHtml(repo.name);
    const summary = escapeHtml(description);
    const language = repo.language ? `<small class="repo-language">${escapeHtml(repo.language)}</small>` : '';
    const inline = description ? `<span class="summary-inline" dir="auto">${summary}</span>` : '';
    const award = hall && awards[index] ? ' class="' + awards[index] + '"' : '';
    const changeClass = repo.change > 0 ? 'change positive' : 'change';
    const movement = hall ? rankMovement(repo.rankChange, lang) : null;
    const badge = movement ? `
    <span class="rank-movement ${movement.tone}" title="${escapeHtml(movement.label)}">
      <span aria-hidden="true">${movement.text}</span>
      <span class="sr-only">${escapeHtml(movement.label)}</span>
    </span>` : '';
    return [`<tr${award}>
  <td class="rank"><span class="rank-number">${number.format(index + 1)}</span>${badge}</td>
  <th scope="row" class="repo"><a href="https://github.com/${name}">${name}</a>${language}${inline}</th>
  <td class="summary" dir="auto">${summary || '—'}</td>
  <td class="stars">${number.format(repo.stars)}</td>
  <td class="${changeClass}">${formatChange(repo.change, lang)}</td>
</tr>`];
  });
}
