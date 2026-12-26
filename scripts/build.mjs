// Builds dist/: the page, recommendations.md for agents and recommendations.json.
import { cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { readData, validate } from './data.mjs';

const ROOT = new URL('../', import.meta.url);
const plural = new Intl.PluralRules('uk');
const longDate = new Intl.DateTimeFormat('uk', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });

const count = (n, one, few, many) => `${n} ${{ one, few }[plural.select(n)] ?? many}`;
const esc = (value) => String(value).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const clock = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
const videoUrl = (episode, time) => `https://www.youtube.com/watch?v=${episode.videoId}${time ? `&t=${time}s` : ''}`;
const mainUrl = (item) => item.archiveUrl ?? item.url;

function renderItem(item, episode, index, categories) {
  const meta = [item.format, categories[item.category]].filter(Boolean).map(esc).join(' · ')
    + (item.archiveUrl ? ' <span class="archived">Архівна копія</span>' : '');
  const title = mainUrl(item) ? `<a href="${esc(mainUrl(item))}" target="_blank" rel="noopener">${esc(item.title)}</a>` : esc(item.title);
  const links = (item.links ?? []).map((l) => `<li><a href="${esc(l.url)}" target="_blank" rel="noopener">${esc(l.title)}</a></li>`).join('');
  return `<article class="item" id="${episode.number}-${index + 1}" data-category="${esc(item.category ?? '')}">
${meta ? `<p class="meta">${meta}</p>` : ''}
<h3>${title}</h3>
${item.about ? `<p>${esc(item.about)}</p>` : ''}
${item.why ? `<p class="why"><b>Чому раджу:</b> ${esc(item.why)}</p>` : ''}
${links ? `<ul class="links">${links}</ul>` : ''}
${item.archiveUrl ? '<p class="note">Оригінал уже не відкривається, тому посилання веде на копію у Wayback Machine.</p>' : ''}
<p class="foot"><a class="watch" href="${esc(videoUrl(episode, item.time))}" target="_blank" rel="noopener">Дивитися у випуску${item.time ? ` з ${clock(item.time)}` : ''}</a>${(item.tags ?? []).map((t) => `<button type="button" class="tag" data-tag="${esc(t)}">${esc(t)}</button>`).join('')}</p>
</article>`;
}

export function renderBanner(banner) {
  if (!banner) return '';
  const { text, action, url, until } = banner;
  if (!text || !action || !/^https:\/\//.test(url)) throw new Error('data/banner.json needs text, action and an https url');
  if (until && !/^\d{4}-\d{2}-\d{2}$/.test(until)) throw new Error('data/banner.json: until must be YYYY-MM-DD');
  return `<a class="banner" href="${esc(url)}"${until ? ` data-until="${until}"` : ''} target="_blank" rel="noopener"><span>${esc(text)}</span> <b>${esc(action)}</b></a>`;
}

export function renderHtml(template, { categories, episodes }, banner = null) {
  const items = episodes.flatMap((episode) => episode.items);
  const chips = Object.entries(categories).map(([id, label]) => {
    const total = items.filter((item) => item.category === id).length;
    return `<button type="button" class="chip" data-category="${esc(id)}" aria-pressed="false">${esc(label)} <span>${total}</span></button>`;
  }).join('\n');
  const list = episodes.map((episode) => `<section class="episode">
<header><h2>#${episode.number}</h2><time datetime="${episode.date}">${longDate.format(new Date(episode.date))}</time></header>
<div class="items">${episode.items.map((item, i) => renderItem(item, episode, i, categories)).join('\n')}</div>
</section>`).join('\n');
  const slots = {
    SUMMARY: `${count(items.length, 'рекомендація', 'рекомендації', 'рекомендацій')} з ${count(episodes.length, 'випуску', 'випусків', 'випусків')} DOU News`,
    BANNER: renderBanner(banner),
    TOTAL: items.length,
    CHIPS: chips,
    EPISODES: list,
  };
  return template.replace(/\{\{(\w+)\}\}/g, (_, name) => slots[name]);
}

export function renderMarkdown({ categories, episodes }) {
  const entries = episodes.flatMap((episode) => episode.items.map((item) => ({ item, episode })));
  const groups = [...Object.entries(categories), [undefined, 'Без категорії']];
  const lines = [
    '# Рекомендації з DOU News',
    '',
    '> Що Євген Ковалевський радить у рубриці «Рекомендації» щотижневого випуску DOU News на YouTube.',
    '',
    `Оновлено за випуском #${episodes[0].number} від ${episodes[0].date}. Усього рекомендацій: ${entries.length}.`,
    'Описи — стислий переказ сказаного у відео, а не дослівні цитати. Ті самі дані в JSON: recommendations.json.',
    'Ліцензія: CC BY 4.0. Автор: Євген Ковалевський, DOU News, https://jenkokov.github.io/dou-recommendations/',
  ];
  for (const [id, label] of groups) {
    const group = entries.filter(({ item }) => item.category === id);
    if (!group.length) continue;
    lines.push('', `## ${label}`);
    for (const { item, episode } of group) {
      lines.push('', `### ${item.title}`, '');
      if (item.url) lines.push(`- Посилання: ${item.url}`);
      if (item.archiveUrl) lines.push(`- Архівна копія (оригінал недоступний): ${item.archiveUrl}`);
      for (const link of item.links ?? []) lines.push(`- ${link.title}: ${link.url}`);
      if (item.format) lines.push(`- Формат: ${item.format}`);
      if (item.about) lines.push(`- Що це: ${item.about}`);
      if (item.why) lines.push(`- Чому радить: ${item.why}`);
      if (item.tags?.length) lines.push(`- Теги: ${item.tags.join(', ')}`);
      lines.push(`- Випуск: #${episode.number}, ${episode.date}, ${videoUrl(episode, item.time)}`);
    }
  }
  return lines.join('\n') + '\n';
}

if (import.meta.main) {
  const data = await readData();
  const banner = JSON.parse(await readFile(new URL('data/banner.json', ROOT), 'utf8'));
  const errors = validate(data);
  if (errors.length) {
    console.error(errors.join('\n'));
    process.exit(1);
  }
  const dist = new URL('dist/', ROOT);
  await rm(dist, { recursive: true, force: true });
  await mkdir(dist);
  await cp(new URL('site/', ROOT), dist, { recursive: true });
  await writeFile(new URL('index.html', dist), renderHtml(await readFile(new URL('site/index.html', ROOT), 'utf8'), data, banner));
  await writeFile(new URL('recommendations.md', dist), renderMarkdown(data));
  await writeFile(new URL('recommendations.json', dist), JSON.stringify(data));
  const bare = data.episodes.flatMap((e) => e.items.filter((i) => !i.about || !i.category).map((i) => `#${e.number} ${i.title}`));
  console.log(`Built dist/${bare.length ? `. Missing description or category: ${bare.join('; ')}` : ''}`);
}
