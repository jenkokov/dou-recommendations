import { readFile, writeFile } from 'node:fs/promises';

const FILE = new URL('../data/recommendations.json', import.meta.url);

export async function readData() {
  return JSON.parse(await readFile(FILE, 'utf8'));
}

export async function writeData(data) {
  await writeFile(FILE, formatData(data));
}

/** JSON з тегами в один рядок, щоб файл було зручно правити руками. */
export function formatData(data) {
  const json = JSON.stringify(data, null, 2);
  return json.replace(/"tags": \[\s+([^\]]*?)\s+\]/g, (_, tags) => `"tags": [${tags.replace(/\s*\n\s*/g, ' ')}]`) + '\n';
}

/** Повертає список помилок у даних. */
export function validate({ categories, episodes }) {
  const errors = [];
  const isHttp = (value) => URL.canParse(value) && /^https?:$/.test(new URL(value).protocol);
  const numbers = new Set();
  for (const { number, date, videoId, items } of episodes) {
    if (!Number.isInteger(number)) errors.push(`Випуск без номера: ${number}`);
    if (numbers.has(number)) errors.push(`#${number}: випуск повторюється`);
    numbers.add(number);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) errors.push(`#${number}: дата має бути у форматі РРРР-ММ-ДД`);
    if (!/^[\w-]{11}$/.test(videoId)) errors.push(`#${number}: неправильний videoId`);
    if (!items?.length) errors.push(`#${number}: немає рекомендацій`);
    for (const item of items ?? []) {
      const where = `#${number} «${item.title}»`;
      if (!item.title) errors.push(`${where}: немає title`);
      if (item.category && !Object.hasOwn(categories, item.category)) errors.push(`${where}: невідома категорія ${item.category}`);
      const urls = [item.url, item.archiveUrl, ...(item.links ?? []).map((link) => link.url)];
      for (const url of urls) if (url !== undefined && !isHttp(url)) errors.push(`${where}: неправильне посилання ${url}`);
    }
  }
  return errors;
}
