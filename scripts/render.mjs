import { readFile, writeFile } from 'node:fs/promises';
import { api, copy, github, site } from '../docs/copy.mjs';
import { describeDate, formatChange, rankings, weekBefore } from '../docs/model.mjs';

const root = new URL('../', import.meta.url);
const read = path => readFile(new URL(path, root), 'utf8');
const index = JSON.parse(await read('docs/data/index.json'));
const latest = index.weeks[0];
const prior = latest && index.weeks.find(entry => entry.week === weekBefore(latest.week));
const snapshotFor = async entry => entry && JSON.parse(await read('docs/data/' + entry.week + '.json'));
const [current, previous] = await Promise.all([snapshotFor(latest), snapshotFor(prior)]);
const { total, weekly } = current ? rankings(current, previous) : { total: [], weekly: [] };

function renderReadme(lang, strings, alternate) {
  const page = lang === 'ko' ? site + alternatePage('ko') : site;
  const table = (entries, showChange) => {
    const header = `| # | ${strings.repository} | ${strings.stars} |`;
    const align = '| --: | --- | --: |';
    const rows = entries.map((repo, i) => {
      const row = `| ${i + 1} | [${repo.name}](https://github.com/${repo.name}) | ${repo.stars.toLocaleString(lang)} |`;
      return showChange ? row + ' ' + formatChange(repo.change, lang) + ' |' : row;
    });
    return [
      showChange ? header + ' ' + strings.change + ' |' : header,
      showChange ? align + ' --: |' : align,
      ...rows,
    ].join('\n');
  };

  const gains = weekly.filter(repo => repo.change > 0).slice(0, 5);
  return [
    '# ' + strings.title,
    '',
    strings.description,
    '',
    `[${strings.full}](${page}) · [${strings.otherLanguage}](${alternate.readme})`,
    '',
    current ? `${strings.saved} **${current.collectedAt.slice(0, 10)} UTC**` : strings.loading,
    '',
    '## ' + strings.top10,
    '',
    current ? table(total.slice(0, 10), false) : strings.loading,
    '',
    '## ' + strings.top5,
    '',
    gains.length ? table(gains, true) : previous ? strings.noGains : strings.initial,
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

const escape = value => String(value).replaceAll('&', '&amp;')
  .replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
function alternatePage(lang) {
  return lang === 'ko' ? 'ko.html' : './';
}

function renderPage(lang, strings, otherLang) {
  const rows = total.slice(0, 10).map((repo, i) => `
          <tr><td>${i + 1}</td><th scope="row"><a href="https://github.com/${repo.name}">${repo.name}</a>${repo.language ? `<small>${escape(repo.language)}</small>` : ''}</th><td>${repo.stars.toLocaleString(lang)}</td><td>${formatChange(repo.change, lang)}</td></tr>`).join('');
  const date = current ? describeDate(current.collectedAt, lang) : '';
  const snapshotLink = current ? 'data/' + current.week + '.json' : '';
  return `<!doctype html>
<html lang="${lang}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="description" content="${escape(strings.description)}">
  <meta property="og:title" content="${strings.title}">
  <meta property="og:description" content="${escape(strings.description)}">
  <link rel="canonical" href="${site}${lang === 'ko' ? 'ko.html' : ''}">
  <link rel="alternate" hreflang="en" href="${site}">
  <link rel="alternate" hreflang="ko" href="${site}ko.html">
  <link rel="alternate" hreflang="x-default" href="${site}">
  <link rel="stylesheet" href="style.css">
  <script type="module" src="app.mjs"></script>
  <title>${strings.title}</title>
</head>
<body>
  <header class="hero">
    <div class="wrap">
      <nav aria-label="${lang === 'ko' ? '관련 링크' : 'Related links'}">
        <a href="${github}${lang === 'ko' ? '/blob/main/README.ko.md' : ''}">GitHub</a>
        <a id="language" href="${alternatePage(otherLang)}" hreflang="${otherLang}" lang="${otherLang}">${strings.otherLanguage}</a>
      </nav>
      <h1>${strings.title}</h1>
      <p>${escape(strings.description)}</p>
    </div>
  </header>
  <main class="wrap">
    <section aria-labelledby="board-title" class="board">
      <div id="filters" class="filters" hidden>
        <div class="boards">
          <button type="button" id="total" aria-pressed="true">${strings.total}</button>
          <button type="button" id="weekly" aria-pressed="false">${strings.weekly}</button>
        </div>
        <label>${strings.snapshot}<select id="week"></select></label>
        <label>${strings.search}<input id="search" type="search" placeholder="${strings.placeholder}"></label>
      </div>
      <div class="board-heading">
        <h2 id="board-title">${strings.top10}</h2>
        <p id="status" role="status">${date ? date + ' UTC' : strings.loading}</p>
      </div>
      <p id="empty" hidden></p>
      <table id="ranks" aria-labelledby="board-title"${rows ? '' : ' hidden'}>
        <thead><tr><th scope="col">${strings.rank}</th><th scope="col">${strings.repository}</th><th scope="col">${strings.stars}</th><th scope="col">${strings.change}</th></tr></thead>
        <tbody>${rows}
        </tbody>
      </table>
      <p class="snapshot"><a id="snapshot" href="${snapshotLink}"${snapshotLink ? '' : ' hidden'}>${strings.download}</a></p>
    </section>
    <details class="method" id="method">
      <summary>${strings.method}</summary>
      <p>${escape(strings.totalScope)} <a href="${api}">GitHub Search API</a></p>
      <p>${escape(strings.weeklyScope)}</p>
      <p>${escape(strings.schedule)}</p>
    </details>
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
