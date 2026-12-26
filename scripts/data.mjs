import { readFile, writeFile } from 'node:fs/promises';

const FILE = new URL('../data/recommendations.json', import.meta.url);

export async function readData() {
  return JSON.parse(await readFile(FILE, 'utf8'));
}

export async function writeData(data) {
  await writeFile(FILE, formatData(data));
}

/** Formats JSON with tags on one line, so the file is easy to edit by hand. */
export function formatData(data) {
  const json = JSON.stringify(data, null, 2);
  return json.replace(/"tags": \[\s+([^\]]*?)\s+\]/g, (_, tags) => `"tags": [${tags.replace(/\s*\n\s*/g, ' ')}]`) + '\n';
}

/** Returns a list of problems found in the data. */
export function validate({ categories, episodes }) {
  const errors = [];
  const isHttp = (value) => URL.canParse(value) && /^https?:$/.test(new URL(value).protocol);
  const numbers = new Set();
  for (const { number, date, videoId, items } of episodes) {
    if (!Number.isInteger(number)) errors.push(`Episode without a valid number: ${number}`);
    if (numbers.has(number)) errors.push(`#${number}: duplicate episode`);
    numbers.add(number);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) errors.push(`#${number}: date must be YYYY-MM-DD`);
    if (!/^[\w-]{11}$/.test(videoId)) errors.push(`#${number}: invalid videoId`);
    if (!items?.length) errors.push(`#${number}: no recommendations`);
    for (const item of items ?? []) {
      const where = `#${number} "${item.title}"`;
      if (!item.title) errors.push(`${where}: missing title`);
      if (item.category && !Object.hasOwn(categories, item.category)) errors.push(`${where}: unknown category ${item.category}`);
      const urls = [item.url, item.archiveUrl, ...(item.links ?? []).map((link) => link.url)];
      for (const url of urls) if (url !== undefined && !isHttp(url)) errors.push(`${where}: invalid URL ${url}`);
    }
  }
  return errors;
}
