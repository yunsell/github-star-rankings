import { readFile, writeFile } from 'node:fs/promises';
import { api, copy, github, site } from '../docs/copy.mjs';
import { descriptionFor } from '../docs/descriptions.mjs';
import { describeDate, formatChange, hallHighlights, rankings, weekBefore } from '../docs/model.mjs';
import { escapeHtml, hallSummaryContent, rankMovement, rankingRows } from '../docs/rows.mjs';

const root = new URL('../', import.meta.url);
const read = path => readFile(new URL(path, root), 'utf8');
const index = JSON.parse(await read('docs/data/index.json'));
const latest = index.weeks[0];
const prior = latest && index.weeks.find(entry => entry.week === weekBefore(latest.week));
const snapshotFor = async entry => entry && JSON.parse(await read('docs/data/' + entry.week + '.json'));
const [current, previous] = await Promise.all([snapshotFor(latest), snapshotFor(prior)]);
const { hall, weekly } = current ? rankings(current, previous) : { hall: [], weekly: [] };
const highlights = hallHighlights(hall);
const medals = ['🥇', '🥈', '🥉'];
const markdownText = text => text.replace(/[\r\n]+/g, ' ').replace(/[\\`*_~[\]<>|]/g, '\\$&');

function renderReadme(lang, strings, alternate) {
  const page = lang === 'ko' ? site + strings.file : site;
  const summaryLines = [];
  if (highlights) {
    const links = repositories => repositories.map(repo =>
      `[${repo.name} (${strings.placement(repo.rank)})](https://github.com/${repo.name})`).join(' · ');
    const climb = highlights.rise
      ? rankMovement(highlights.rise, lang).text + ' · ' + links(highlights.climbers)
      : strings.noRankRise;
    summaryLines.push(
      `- **${strings.biggestRise}** ${climb}`,
      `- **${strings.enteredHall}** ${links(highlights.newcomers) || strings.noNewEntries}`,
      '',
    );
  }
  const table = (entries, hallOfFame) => {
    const showRankChange = hallOfFame && Boolean(highlights);
    const header = ['#', strings.repository, strings.about, strings.stars];
    const align = ['--:', '---', '---', '--:'];
    if (showRankChange) {
      header.splice(1, 0, strings.rankChange);
      align.splice(1, 0, ':--:');
    }
    if (!hallOfFame) {
      header.push(strings.change);
      align.push('--:');
    }
    const rows = entries.map((repo, i) => {
      const medal = hallOfFame && medals[i] ? medals[i] + ' ' : '';
      const name = `[${repo.name}](https://github.com/${repo.name})`;
      const description = markdownText(descriptionFor(repo, lang)) || '—';
      const row = [medal + (i + 1), name, description, repo.stars.toLocaleString(lang)];
      if (showRankChange) {
        const movement = rankMovement(repo.rankChange, lang);
        row.splice(1, 0, movement.tone === 'same' ? movement.text : '**' + movement.text + '**');
      }
      if (!hallOfFame) row.push(formatChange(repo.change, lang));
      return row;
    });
    return [header, align, ...rows].map(row => '| ' + row.join(' | ') + ' |').join('\n');
  };

  const gains = weekly.filter(repo => repo.change > 0).slice(0, 5);
  return [
    '# ' + strings.title,
    '',
    strings.description,
    '',
    `[${strings.full}](${page}) · [${strings.otherLanguage}](${alternate.readme})`,
    '',
    '## 🏆 ' + strings.hallTitle + ' · ' + strings.hall,
    '',
    current ? `${strings.saved} **${current.collectedAt.slice(0, 10)} UTC**` : strings.loading,
    '',
    ...summaryLines,
    current ? table(hall, true) : '',
    '',
    ...(highlights ? [strings.rankDefinition, ''] : []),
    '## ' + strings.top5,
    '',
    gains.length ? table(gains, false) : previous ? strings.noGains : strings.initial,
    '',
    '## ' + strings.method,
    '',
    strings.totalScope + ' [GitHub Search API](' + api + ')',
    '',
    strings.weeklyScope,
    '',
    strings.schedule,
    '',
  ].join('\n');
}

function alternatePage(lang) {
  return lang === 'ko' ? 'ko.html' : './';
}

function renderPage(lang, strings, otherLang) {
  const rows = rankingRows(hall, lang, { hall: true }).join('\n');
  const title = strings.hallTitle + ' · ' + strings.title;
  const date = current ? describeDate(current.collectedAt, lang) : '';
  const snapshotLink = current ? 'data/' + current.week + '.json' : '';
  return `<!doctype html>
<html lang="${lang}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="description" content="${escapeHtml(strings.description)}">
  <meta property="og:title" content="${title}">
  <meta property="og:description" content="${escapeHtml(strings.description)}">
  <link rel="canonical" href="${site}${lang === 'ko' ? 'ko.html' : ''}">
  <link rel="alternate" hreflang="en" href="${site}">
  <link rel="alternate" hreflang="ko" href="${site}ko.html">
  <link rel="alternate" hreflang="x-default" href="${site}">
  <link rel="stylesheet" href="style.css?v=3">
  <script type="module" src="app.mjs?v=3"></script>
  <title>${title}</title>
</head>
<body>
  <header class="hero">
    <div class="wrap">
      <nav aria-label="${lang === 'ko' ? '관련 링크' : 'Related links'}">
        <a class="brand" href="${github}${lang === 'ko' ? '/blob/main/README.ko.md' : ''}">${strings.title}</a>
        <a id="language" href="${alternatePage(otherLang)}" hreflang="${otherLang}" lang="${otherLang}">${strings.otherLanguage}</a>
      </nav>
      <h1>${strings.hallTitle}</h1>
      <p>${escapeHtml(strings.description)}</p>
    </div>
  </header>
  <main class="wrap layout">
    <section aria-labelledby="board-title" class="board">
      <div id="filters" class="filters" hidden>
        <div class="boards">
          <button type="button" id="hall" aria-pressed="true">${strings.hall}</button>
          <button type="button" id="total" aria-pressed="false">${strings.total}</button>
          <button type="button" id="weekly" aria-pressed="false">${strings.weekly}</button>
        </div>
        <label>${strings.snapshot}<select id="week"></select></label>
        <label>${strings.search}<input id="search" type="search" placeholder="${strings.placeholder}"></label>
      </div>
      <div class="board-heading">
        <h2 id="board-title">${strings.hallHeading}</h2>
        <p id="status" role="status">${date ? date + ' UTC' : strings.loading}</p>
      </div>
      <dl id="hall-highlights" class="hall-highlights"${highlights ? '' : ' hidden'}>${hallSummaryContent(highlights, lang)}</dl>
      <p id="empty" hidden></p>
      <table id="ranks" aria-labelledby="board-title"${previous ? '' : ' class="no-baseline"'}${rows ? '' : ' hidden'}>
        <thead><tr>
          <th scope="col" class="rank">${strings.rank}</th>
          <th scope="col" class="repo">${strings.repository}</th>
          <th scope="col" class="summary">${strings.about}</th>
          <th scope="col" class="stars">${strings.stars}</th>
          <th scope="col" class="change">${strings.change}</th>
        </tr></thead>
        <tbody>
${rows}
        </tbody>
      </table>
    </section>
    <aside class="guide" aria-labelledby="guide-title">
      <h2 id="guide-title">${strings.guide}</h2>
      <dl>
        <dt>${strings.rankChange}</dt>
        <dd>${strings.rankDefinition}</dd>
        <dt>${strings.stars}</dt>
        <dd>${strings.starDefinition}</dd>
        <dt>${strings.weekly}</dt>
        <dd>${strings.changeDefinition}</dd>
      </dl>
      <details class="method" id="method">
        <summary>${strings.method}</summary>
        <p>${strings.totalScope} <a href="${api}">GitHub Search API</a></p>
        <p>${strings.weeklyScope}</p>
        <p>${strings.schedule}</p>
      </details>
      <p class="snapshot"><a id="snapshot" href="${snapshotLink}"${snapshotLink ? '' : ' hidden'}>${strings.download}</a></p>
    </aside>
  </main>
</body>
</html>
`;
}

for (const [lang, strings] of Object.entries(copy)) {
  const otherLang = lang === 'en' ? 'ko' : 'en';
  const outputs = {
    [strings.readme]: renderReadme(lang, strings, copy[otherLang]),
    ['docs/' + strings.file]: renderPage(lang, strings, otherLang),
  };
  for (const [path, output] of Object.entries(outputs)) {
    if (process.argv.includes('--check')) {
      if (await read(path) !== output) throw new Error(path + ' is out of date.');
    } else {
      await writeFile(new URL(path, root), output);
    }
  }
}
