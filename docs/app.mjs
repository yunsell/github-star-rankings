import { copy } from './copy.mjs?v=3';
import { describeDate, hallHighlights, rankings, weekBefore } from './model.mjs?v=3';
import { hallSummaryContent, rankingRows } from './rows.mjs?v=3';

const lang = document.documentElement.lang;
const strings = copy[lang];
const controls = document.querySelector('#filters');
const buttons = [...document.querySelectorAll('.boards button')];
const weekSelector = document.querySelector('#week');
const input = document.querySelector('#search');
const language = document.querySelector('#language');
const status = document.querySelector('#status');
const heading = document.querySelector('#board-title');
const highlights = document.querySelector('#hall-highlights');
const empty = document.querySelector('#empty');
const table = document.querySelector('#ranks');
const body = table.tBodies[0];
const download = document.querySelector('#snapshot');
const initialURL = new URL(location.href);
const languagePage = new URL(language.href);
const headings = { hall: strings.hallHeading, total: strings.totalHeading, weekly: strings.weekly };
const requestedBoard = initialURL.searchParams.get('board');
let board = Object.hasOwn(headings, requestedBoard) ? requestedBoard
  : initialURL.searchParams.has('q') ? 'total' : 'hall';
let weeks;
let current;
let previous;
let entries;
let requestId = 0;

async function readData(path) {
  const response = await fetch(new URL('data/' + path, import.meta.url));
  if (!response.ok) throw new Error('Snapshot request failed.');
  return response.json();
}

function render() {
  const query = input.value.trim();
  const matched = rankingRows(entries[board], lang, { hall: board === 'hall', query: query.toLocaleLowerCase(lang) });
  body.innerHTML = matched.join('\n');
  table.classList.toggle('no-baseline', !previous);
  table.hidden = matched.length === 0;
  empty.hidden = matched.length > 0;
  let emptyMessage = board === 'hall' ? strings.noHallResults : strings.noResults;
  if (board === 'weekly' && !entries.weekly.length) {
    emptyMessage = previous ? strings.noOverlap : strings.initial;
  }
  empty.textContent = emptyMessage;
  heading.textContent = headings[board];
  highlights.hidden = board !== 'hall' || highlights.childElementCount === 0;
  status.textContent = describeDate(current.collectedAt, lang) + ' UTC · ' + strings.results(matched.length);
  download.href = 'data/' + current.week + '.json';
  download.hidden = false;
  for (const button of buttons) button.setAttribute('aria-pressed', String(button.id === board));

  const params = new URLSearchParams();
  if (current.week !== weeks[0].week) params.set('week', current.week);
  if (board !== 'hall' || query) params.set('board', board);
  if (query) params.set('q', query);
  const pageURL = new URL(location.href);
  pageURL.search = params.toString();
  history.replaceState(null, '', pageURL);
  languagePage.search = pageURL.search;
  language.href = languagePage.href;
}

async function showWeek(entry) {
  const request = ++requestId;
  status.textContent = strings.loading;
  const earlier = weekBefore(entry.week);
  const hasPrevious = weeks.some(item => item.week === earlier);

  try {
    const [next, prior] = await Promise.all([
      readData(entry.week + '.json'),
      hasPrevious ? readData(earlier + '.json') : null,
    ]);
    if (request !== requestId) return;
    entries = rankings(next, prior);
    highlights.innerHTML = hallSummaryContent(hallHighlights(entries.hall), lang);
    current = next;
    previous = prior;
    weekSelector.value = current.week;
    render();
    controls.hidden = false;
  } catch {
    if (request !== requestId) return;
    if (current) weekSelector.value = current.week;
    status.textContent = current ? strings.snapshotError : strings.loadError;
  }
}

async function start() {
  ({ weeks } = await readData('index.json'));
  if (!weeks.length) return;
  for (const entry of weeks) {
    weekSelector.add(new Option(describeDate(entry.collectedAt, lang), entry.week));
  }
  input.value = initialURL.searchParams.get('q') ?? '';
  const selected = weeks.find(entry => entry.week === initialURL.searchParams.get('week')) ?? weeks[0];
  await showWeek(selected);
}

for (const button of buttons) {
  button.addEventListener('click', () => {
    board = button.id;
    render();
  });
}
input.addEventListener('input', render);
weekSelector.addEventListener('change', () => {
  const entry = weeks.find(item => item.week === weekSelector.value);
  if (entry) showWeek(entry);
});

start().catch(() => { status.textContent = strings.loadError; });
