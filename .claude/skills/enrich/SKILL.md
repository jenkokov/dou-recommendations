---
name: enrich
description: Fills in categories, descriptions and tags for new DOU News recommendations from the episode captions. Use when data/recommendations.json has recommendations without about or category, or when asked to process a new episode.
---

All content fields are written in Ukrainian.

1. Run `git pull`, then `npm run sync`. If YouTube RSS responds with an error, retry a couple of times, then continue: new episodes often arrive with the pull. Mention the failed sync at the end.
2. `npm run build` lists recommendations without a description. If there are none, say so and stop.
3. For each such episode run `npm run transcript -- <number>`. These are auto-generated captions that often garble names, so check them against the linked page. IMDb pages come back empty to curl; use `https://v3.sg.media-imdb.com/suggestion/t/<tt id>.json` for the title, year and cast.
4. If the local, untracked `data/drafts.json` exists, use its entries for recommendations with the same `url`, but check `why` against the captions, rewrite anything that was not said, and add `time`. Remove used entries from the drafts.
5. In `data/recommendations.json`, fill in the fields, following the neighbouring episodes:
   - `title`: short name of the thing itself, without «Стаття про…»;
   - `category`: a key from `categories`; `format`: reuse an existing value;
   - `time`: the second when this particular recommendation starts. Sync gives every item the start of the whole section, so replace it, and order the items by `time`;
   - `about`: one sentence on what it is;
   - `why`: one or two sentences in the first person on why Zhenya recommends it. Only what was actually said in the video;
   - `tags`: 1–3 tags, reusing existing ones where possible.
6. If one recommendation covers several things, merge them into one entry with `links`. Remove one-off fundraisers. Skip mentions of this site itself.
7. Run `npm test && npm run build`. Both must pass, with no missing descriptions left for the processed episodes.
8. Check `git status --short` and `git log @{u}..`:
   - If `data/recommendations.json` is the only changed file and there are no other unpushed commits, commit it and push to `main` without asking. The user has pre-approved this.
   - Otherwise, or if a check failed or you are unsure about an entry, show the changes and ask first.
   - Never force-push. If the push is rejected, stop and report it.
9. Show the new entries and the commit hash.
