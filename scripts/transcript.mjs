// Prints what is said in the recommendations section: npm run transcript -- 281
import { execFileSync } from 'node:child_process';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { readData } from './data.mjs';

const number = Number(process.argv[2]);
const episode = (await readData()).episodes.find((e) => e.number === number);
if (!episode) throw new Error(`Episode #${process.argv[2]} is not in data/recommendations.json`);

const dir = await mkdtemp(join(tmpdir(), 'dou-'));
try {
  execFileSync('yt-dlp', [
    '--quiet', '--no-warnings', '--skip-download', '--write-auto-subs', '--sub-langs', 'uk-orig',
    '--sub-format', 'json3', '-o', join(dir, 'video'), `https://www.youtube.com/watch?v=${episode.videoId}`,
  ], { stdio: 'inherit' });
  const { events } = JSON.parse(await readFile(join(dir, 'video.uk-orig.json3'), 'utf8'));
  const start = Math.min(...episode.items.map((item) => item.time ?? 0));
  let line = '';
  let lineStart = start;
  for (const event of events) {
    for (const { utf8, tOffsetMs = 0 } of event.segs ?? []) {
      const time = (event.tStartMs + tOffsetMs) / 1000;
      if (time < start) continue;
      if (time - lineStart > 15) {
        console.log(`[${Math.floor(lineStart)}] ${line.trim()}`);
        line = '';
        lineStart = time;
      }
      line += utf8.replaceAll('\n', ' ');
    }
  }
  console.log(`[${Math.floor(lineStart)}] ${line.trim()}`);
} finally {
  await rm(dir, { recursive: true });
}
