const URL_RE = /https?:\/\/\S+/;
const HEADING_RE = /рекомендац|(?:радить|рекомендує).*Женя|Женя.*(?:радить|рекомендує)/i;
const TIMECODE_RE = /^((?:\d+:)?\d{1,2}:\d{2})\s/;

export function toSeconds(timecode) {
  return timecode.split(':').reduce((total, part) => total * 60 + Number(part), 0);
}

export function cleanUrl(raw) {
  const url = new URL(raw);
  for (const key of [...url.searchParams.keys()]) {
    if (key === '_bhlid' || key.startsWith('utm_')) url.searchParams.delete(key);
  }
  return url.href;
}

/** Extracts the recommendations block and its timecode from a video description. */
export function parseDescription(description) {
  const lines = description.split('\n').map((line) => line.trim());
  const headings = lines.filter((line) => HEADING_RE.test(line) && !URL_RE.test(line));
  const timecode = headings.map((line) => line.match(TIMECODE_RE)?.[1]).find(Boolean);

  const items = [];
  const heading = headings.at(-1);
  const block = heading ? lines.slice(lines.lastIndexOf(heading) + 1) : [];
  if (heading?.endsWith(':')) while (block[0] === '') block.shift();
  for (const line of block) {
    if (!line || TIMECODE_RE.test(line)) break;
    const url = line.match(URL_RE)?.[0];
    const title = (url ? line.slice(0, line.indexOf(url)) : line).replace(/^[\s–—-]+|[\s\u200b:–—-]+$/gu, '');
    if (url) items.push({ title: title || new URL(url).hostname, url: cleanUrl(url) });
    else if (!line.endsWith(':')) items.push({ title });
  }
  if (!items.some((item) => item.url)) items.length = 0;
  return { time: timecode ? toSeconds(timecode) : null, items };
}

/** Episode number from the title, or null if the video is not DOU News. */
export function episodeNumber(title) {
  const match = title.match(/DOU News\s*#(\d+)/i) ?? title.match(/^#(\d{3,})$/);
  return match ? Number(match[1]) : null;
}
