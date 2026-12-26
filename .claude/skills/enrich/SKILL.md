---
name: enrich
description: Fills in categories, descriptions and tags for new DOU News recommendations from the episode captions. Use when data/recommendations.json has recommendations without about or category, or when asked to process a new episode.
---

All content fields are written in Ukrainian.

1. Run `git pull`, then `npm run sync`.
2. `npm run build` lists recommendations without a description. If there are none, say so and stop.
3. For each such episode run `npm run transcript -- <number>`. These are auto-generated captions that often garble names, so check them against the linked page.
4. If the local, untracked `data/drafts.json` exists, use its entries for recommendations with the same `url`, but check `why` against the captions and add `time`. Remove used entries from the drafts.
5. In `data/recommendations.json`, fill in the fields, following the neighbouring episodes:
   - `title`: short name of the thing itself, without «Стаття про…»;
   - `category`: a key from `categories`; `format`: reuse an existing value;
   - `time`: the second when this particular recommendation starts;
   - `about`: one sentence on what it is;
   - `why`: one or two sentences in the first person on why Zhenya recommends it. Only what was actually said in the video;
   - `tags`: 1–3 tags, reusing existing ones where possible.
6. If one recommendation covers several things, merge them into one entry with `links`. Remove one-off fundraisers.
7. Run `npm test && npm run build`. Show the new entries and ask whether to commit and push.
