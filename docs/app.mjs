import { copy } from './copy.mjs';
import { describeDate, formatChange, rankings, weekBefore } from './model.mjs';

const lang = document.documentElement.lang;
const strings = copy[lang];
const controls = document.querySelector('#filters');
const buttons = [...document.querySelectorAll('.boards button')];
const weekSelector = document.querySelector('#week');
const input = document.querySelector('#search');
const language = document.querySelector('#language');
const status = document.querySelector('#status');
const heading = document.querySelector('#board-title');
const empty = document.querySelector('#empty');
const table = document.querySelector('#ranks');
const body = table.tBodies[0];
const download = document.querySelector('#snapshot');
const number = new Intl.NumberFormat(lang);
const initialURL = new URL(location.href);
const languagePage = new URL(language.href);
let board = initialURL.searchParams.get('board') === 'weekly' ? 'weekly' : 'total';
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

function rowFor(repo, rank) {
  const row = document.createElement('tr');
  row.insertCell().textContent = number.format(rank);
  const name = document.createElement('th');
  name.scope = 'row';
  const link = document.createElement('a');
  link.href = 'https://github.com/' + repo.name;
  link.textContent = repo.name;
  name.append(link);
  if (repo.language) {
    const metadata = document.createElement('small');
    metadata.textContent = repo.language;
    name.append(metadata);
  }
  row.append(name);
  row.insertCell().textContent = number.format(repo.stars);
  const change = row.insertCell();
  change.textContent = formatChange(repo.change, lang);
  if (repo.change > 0) change.className = 'positive';
  return row;
}

function render() {
  const query = input.value.trim().toLowerCase();
  const matched = entries[board].flatMap((repo, i) => (
    (repo.name + ' ' + (repo.language ?? '')).toLowerCase().includes(query) ? [rowFor(repo, i + 1)] : []
  ));
  body.replaceChildren(...matched);
  table.hidden = matched.length === 0;
  empty.hidden = matched.length > 0;
  const missingBaseline = board === 'weekly' && !previous;
  empty.textContent = missingBaseline ? strings.initial
    : entries[board].length === 0 ? strings.noOverlap : strings.noResults;
  heading.textContent = strings[board];
  status.textContent = describeDate(current.collectedAt, lang) + ' UTC · ' + strings.results(matched.length);
  download.href = 'data/' + current.week + '.json';
  download.hidden = false;
  for (const button of buttons) button.setAttribute('aria-pressed', String(button.id === board));

  const params = new URLSearchParams();
  if (current.week !== weeks[0].week) params.set('week', current.week);
  if (board === 'weekly') params.set('board', board);
  if (input.value.trim()) params.set('q', input.value.trim());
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
