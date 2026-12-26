import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readData, formatData, validate } from './data.mjs';
import { renderHtml, renderMarkdown } from './build.mjs';
import { episodeNumber, parseDescription } from './parse.mjs';
import { newEpisodes, parseFeed } from './sync.mjs';

test('сучасний формат опису: навігація окремо, блок окремо', () => {
  const result = parseDescription(`📧 Ваші рекомендації надсилайте в Discord — https://discord.com/x
24:12 Рекомендації
26:38 Outro

Рекомендації:
Oiapeda — https://github.com/a/b?_bhlid=123
ChatY2K - https://chaty2k.com/?c=1

Посилання на новини – https://dou.ua/goto/WZO3`);
  assert.deepEqual(result, {
    time: 1452,
    items: [{ title: 'Oiapeda', url: 'https://github.com/a/b' }, { title: 'ChatY2K', url: 'https://chaty2k.com/?c=1' }],
  });
});

test('старіший формат: блок одразу після таймкоду, є рядок без посилання', () => {
  const result = parseDescription('34:31 Що рекомендує Женя: \nВідео https://a.com/\nГра Slay the Spire II');
  assert.equal(result.time, 2071);
  assert.deepEqual(result.items, [{ title: 'Відео', url: 'https://a.com/' }, { title: 'Гра Slay the Spire II' }]);
});

test('найстаріші формати: інший заголовок, порожній рядок, тире на початку', () => {
  assert.deepEqual(parseDescription('26:19 Що Женя радить цього тижня\nArc https://arc.net/'), { time: 1579, items: [{ title: 'Arc', url: 'https://arc.net/' }] });
  assert.deepEqual(parseDescription('Цього тижня Женя рекомендує:\n\n— https://a.com/x\n– гра Astro Bot').items, [{ title: 'a.com', url: 'https://a.com/x' }, { title: 'гра Astro Bot' }]);
});

test('навігація без блоку рекомендацій нічого не дає', () => {
  assert.deepEqual(parseDescription('24:12 Рекомендації\n26:38 Outro').items, []);
});

test('номер є лише в DOU News', () => {
  assert.equal(episodeNumber('Щось | Інше — DOU News #281'), 281);
  assert.equal(episodeNumber('#265'), 265);
  assert.equal(episodeNumber('AI шумлять #11'), null);
});

test('sync додає лише невідомі випуски з рекомендаціями', () => {
  const entry = (id, title, description) => `<entry><yt:videoId>${id}</yt:videoId><title>${title}</title><published>2026-12-28T10:00:00+00:00</published><media:description>${description}</media:description></entry>`;
  const videos = parseFeed(
    entry('aaaaaaaaaaa', 'A &amp; B — DOU News #282', '1:00 Рекомендації:\nX https://x.com/?a=1&amp;b=2') +
    entry('bbbbbbbbbbb', 'DOU News #281', '1:00 Рекомендації:\nY https://y.com/') +
    entry('ccccccccccc', 'DOU News #283', 'ще порожньо'),
  );
  assert.deepEqual(newEpisodes(videos, new Set([281])), [
    { number: 282, date: '2026-12-28', videoId: 'aaaaaaaaaaa', items: [{ title: 'X', url: 'https://x.com/?a=1&b=2', time: 60 }] },
  ]);
});

test('дані коректні й не змінюються після форматування', async () => {
  const data = await readData();
  assert.deepEqual(validate(data), []);
  assert.deepEqual(JSON.parse(formatData(data)), data);
});

test('рекомендація без опису збирається, а HTML екранується', () => {
  const data = { categories: { dev: 'Розробка' }, episodes: [{ number: 1, date: '2026-01-01', videoId: 'aaaaaaaaaaa', items: [{ title: '<script>', url: 'https://x.com/' }] }] };
  assert.doesNotMatch(renderHtml('{{EPISODES}}', data), /<script>|undefined/);
  assert.match(renderMarkdown(data), /## Без категорії/);
});

test('небезпечні посилання не проходять перевірку', () => {
  const data = { categories: {}, episodes: [{ number: 1, date: '2026-01-01', videoId: 'aaaaaaaaaaa', items: [{ title: 'x', url: 'javascript:alert(1)' }] }] };
  assert.equal(validate(data).length, 1);
});
