// Adds new DOU News episodes from the channel RSS feed: descriptions already list the recommendations.
import { episodeNumber, parseDescription } from './parse.mjs';
import { readData, writeData } from './data.mjs';

const FEED = 'https://www.youtube.com/feeds/videos.xml?channel_id=UC6If-LcFxUDJhgL9dmB8oMA';
// This project's own links, in case an episode mentions the site itself.
const OWN_LINK = /^https?:\/\/(?:rec\.jenko\.online|(?:jenkokov\.github\.io|github\.com\/jenkokov)\/dou-recommendations)(?:[/?#]|$)/i;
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
    const { time, items: listed } = parseDescription(description);
    const items = listed.filter((item) => !OWN_LINK.test(item.url ?? ''));
    if (!items.length) {
      console.warn(`#${number}: no recommendations in the description yet, will retry on the next run`);
      continue;
    }
    found.push({ number, date, videoId, items: items.map((item) => (time === null ? item : { ...item, time })) });
  }
  return found;
}

if (import.meta.main) {
  const response = await fetch(FEED);
  if (!response.ok) throw new Error(`YouTube RSS responded with ${response.status}`);
  const videos = parseFeed(await response.text());
  if (!videos.length) throw new Error('YouTube RSS is empty');

  const data = await readData();
  const added = newEpisodes(videos, new Set(data.episodes.map((episode) => episode.number)));
  if (added.length) {
    data.episodes = [...data.episodes, ...added].sort((a, b) => b.number - a.number);
    await writeData(data);
  }
  console.log(added.length ? `Added: ${added.map((e) => `#${e.number}`).join(', ')}` : 'No new episodes');
}
