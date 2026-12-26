const banner = document.querySelector('.banner');
// Dates compare as YYYY-MM-DD strings; "sv" formats them that way.
if (banner?.dataset.until < new Intl.DateTimeFormat('sv', { timeZone: 'Europe/Kyiv' }).format()) banner.remove();

const input = document.querySelector('#q');
const status = document.querySelector('#status');
const chips = [...document.querySelectorAll('.chip')];
const items = [...document.querySelectorAll('.item')];
const episodes = [...document.querySelectorAll('.episode')];
const searchText = new Map(items.map((item) => {
  const parts = [...item.querySelectorAll('.meta, h3, p:not([class]), .links li, .tag')].map((element) => element.textContent);
  // The last node skips the "Чому раджу:" label, which every card has.
  const why = item.querySelector('.why')?.lastChild.textContent ?? '';
  return [item, [`#${item.id.split('-')[0]}`, ...parts, why].join(' ').toLowerCase()];
}));
// Taken before gtag.js wraps it, so typing in the search box is not counted as page views.
const replaceState = history.replaceState.bind(history);
let category = '';

function apply() {
  const words = input.value.toLowerCase().split(/\s+/).filter(Boolean);
  let shown = 0;
  for (const item of items) {
    const match = (!category || item.dataset.category === category) && words.every((word) => searchText.get(item).includes(word));
    item.hidden = !match;
    if (match) shown += 1;
  }
  for (const episode of episodes) episode.hidden = !episode.querySelector('.item:not([hidden])');
  for (const chip of chips) chip.setAttribute('aria-pressed', String(chip.dataset.category === category));
  if (!shown) status.textContent = 'Нічого не знайшлося. Спробуйте інше слово або категорію «Усе».';
  else status.textContent = category || words.length ? `Знайдено: ${shown}` : '';

  const params = new URLSearchParams();
  if (input.value.trim()) params.set('q', input.value.trim());
  if (category) params.set('c', category);
  const query = params.size ? `?${params}` : location.pathname;
  replaceState(null, '', query + (params.size ? '' : location.hash));
}

input.addEventListener('input', apply);
for (const chip of chips) {
  chip.addEventListener('click', () => {
    category = chip.dataset.category;
    apply();
  });
}
document.querySelector('main').addEventListener('click', (event) => {
  const tag = event.target.closest('.tag');
  if (!tag) return;
  category = '';
  input.value = tag.dataset.tag;
  apply();
  scrollTo({ top: 0 });
});
document.querySelector('#random').addEventListener('click', () => {
  let pool = items.filter((item) => !item.hidden);
  if (!pool.length) {
    category = '';
    input.value = '';
    apply();
    pool = items;
  }
  location.hash = pool[Math.floor(Math.random() * pool.length)].id;
});

const params = new URLSearchParams(location.search);
input.value = params.get('q') ?? '';
if (chips.some((chip) => chip.dataset.category === params.get('c'))) category = params.get('c');
if (params.size) apply();
