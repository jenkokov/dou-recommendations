// Додає нові випуски DOU News з RSS каналу: рекомендації вже є в описі відео.
import { episodeNumber, parseDescription } from './parse.mjs';
import { readData, writeData } from './data.mjs';

const FEED = 'https://www.youtube.com/feeds/videos.xml?channel_id=UC6If-LcFxUDJhgL9dmB8oMA';
const ENTITIES = { lt: '<', gt: '>', quot: '"', apos: "'", '#39': "'", amp: '&' };

const decode = (text) => text.replace(/&(lt|gt|quot|apos|#39|amp);/g, (_, name) => ENTITIES[name]);
const tag = (xml, name) => decode(xml.match(new RegExp(`<${name}>([\\s\\S]*?)</${name}>`))?.[1] ?? '');

export function parseFeed(xml) {
  return [...xml.matchAll(/<entry>[\s\S]*?<\/entry>/g)].map(([entry]) => ({
    videoId: tag(entry, 'yt:videoId'),
    title: tag(entry, 'title'),
    date: tag(entry, 'published').slice(0, 10),
    description: tag(entry, 'media:description'),
  }));
}

export function newEpisodes(videos, known) {
  const found = [];
  for (const { videoId, title, date, description } of videos) {
    const number = episodeNumber(title);
    if (!number || known.has(number)) continue;
    const { time, items } = parseDescription(description);
    if (!items.length) {
      console.warn(`#${number}: в описі відео ще немає рекомендацій, спробую наступного разу`);
      continue;
    }
    found.push({ number, date, videoId, items: items.map((item) => (time === null ? item : { ...item, time })) });
  }
  return found;
}

if (import.meta.main) {
  const response = await fetch(FEED);
  if (!response.ok) throw new Error(`YouTube RSS відповів ${response.status}`);
  const videos = parseFeed(await response.text());
  if (!videos.length) throw new Error('YouTube RSS порожній');

  const data = await readData();
  const added = newEpisodes(videos, new Set(data.episodes.map((episode) => episode.number)));
  if (added.length) {
    data.episodes = [...data.episodes, ...added].sort((a, b) => b.number - a.number);
    await writeData(data);
  }
  console.log(added.length ? `Додано: ${added.map((e) => `#${e.number}`).join(', ')}` : 'Нових випусків немає');
}
