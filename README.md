# DOU News recommendations

Everything Yevhen Kovalevskyi has recommended on [DOU News](https://www.youtube.com/@DOU_youtube), a weekly Ukrainian tech news show: a searchable site plus Markdown and JSON for AI agents.

**Site:** https://rec.jenko.online/

The content is in Ukrainian. Code, issues and pull requests are in English.

## For agents

- [recommendations.md](https://rec.jenko.online/recommendations.md): grouped by category, with descriptions, tags and links to the moment in the video
- [recommendations.json](https://rec.jenko.online/recommendations.json): the same data, structured

Descriptions are short paraphrases based on auto-generated captions, not quotes.

## How it works

1. Each episode's YouTube description lists its recommendations under a `Рекомендації:` heading, one `Name — link` per line.
2. Every Monday at 13:05 Kyiv time, and again at 14:05 as a fallback, GitHub Actions reads the channel's RSS feed, adds any new episode to `data/recommendations.json` and deploys the site. To run it sooner, go to Actions → Site → Run workflow.
3. New entries start with only a title, link and timestamp. Running `/enrich` in Claude Code fills in the category, description and tags from the episode's captions.

## Editing the data

`data/recommendations.json` is the single source of truth. Pushing to `main` rebuilds the site. Only `title` is required for a recommendation.

| Field | Meaning |
| --- | --- |
| `url` | main link |
| `links` | several links under one recommendation |
| `archiveUrl` | archived copy, for when the original is gone; the site marks these entries |
| `category` | a key from `categories` at the top of the file |
| `format` | what it is, in Ukrainian: `Стаття`, `Сервіс`, `Гра` and so on |
| `time` | position in the video, in seconds |
| `about` | what it is |
| `why` | why Yevhen recommends it, in the first person and only as said in the video |
| `tags` | one to three tags |

## Banner

`data/banner.json` controls the strip at the top of the page: `text`, `action` (the link label), `url` and an optional `until`, the last day to show it (Kyiv time). To remove the banner, replace the file contents with `null`.

## Analytics

`site/analytics.js` loads Google Analytics through Tag Manager on rec.jenko.online only, with its standard cookies and without ad features. Besides page views it sends `search` and `select_content` with `content_type` set to `recommendation`, `episode`, `banner` or `random`.

## Development

You need Node.js 24 or later, and `yt-dlp` for `transcript`. There are no npm dependencies.

```sh
npm test
npm run build              # builds dist/
npm run sync               # adds new episodes
npm run transcript -- 281  # prints what was said about an episode's recommendations
```

Found a dead link or a mistake? See [CONTRIBUTING.md](CONTRIBUTING.md).

## License

- Code: [MIT](LICENSE)
- Recommendations, meaning `data/` and the generated `recommendations.md` and `recommendations.json`: [CC BY 4.0](data/LICENSE). Credit "Yevhen Kovalevskyi, DOU News" with a link to the site.
- The photo in `site/og.jpg`: all rights reserved, not covered by the licenses above
- [Fixel](https://github.com/MacPaw/Fixel) font by MacPaw: [OFL](site/fonts/OFL.txt)
