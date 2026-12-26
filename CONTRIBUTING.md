# Contributing

Thanks for helping out. Issues, pull requests, commits and code comments are in English. Site text and recommendation content are in Ukrainian.

## What to send

**Open a pull request directly** for:

- dead or wrong links
- typos, wrong names, timestamps, categories or tags
- descriptions that don't match what was said in the video
- small bug fixes

**Open an issue first** for new features, design changes, new categories, new dependencies or changes to the data format.

**Please don't add your own recommendations.** This list only contains what was recommended on DOU News. To suggest something for the show, post it in the [DOU Discord](https://discord.com/invite/cNpSeSh8Cn).

## Making a change

1. Fork the repository and create a branch from `main`, named after the change: `fix-pad-ws-link`.
2. Make the change. The [README](README.md#editing-the-data) describes the data fields and the commands.
3. Run the same checks as CI. You need Node.js 24 or later:

   ```sh
   npm test
   npm run build
   ```

4. For visual changes, open `dist/index.html` and check it on a narrow screen and in both light and dark themes.

Don't commit `dist/`. It is generated on every deploy.

## Editing recommendations

Edit only `data/recommendations.json`.

- **Dead link:** keep `url` as it is and add `archiveUrl` with a [Wayback Machine](https://web.archive.org/) copy. If the page has simply moved, update `url`.
- **`about`:** one neutral sentence on what it is.
- **`why`:** one or two sentences in the first person, using only what was said in the video. Don't add facts or opinions of your own.
- **`category`, `format`, `tags`:** reuse existing values where possible.
- **Links:** no referral or tracking parameters.
- **Order:** newest episode first; within an episode, the order from the video.

## Pull requests

- Keep each pull request to one topic. Several link fixes together are fine; a link fix and a redesign are not.
- Write the title as a short instruction, without a trailing period: `Fix dead link to Pad.ws`, not `fixed links`.
- In the description, say what changed and why. The template will guide you.
- For content changes, link to the moment in the video that supports them.
- For visual changes, add before and after screenshots.
- Add or update a test when you change how descriptions are parsed or how the site is built.
- You may use AI tools, but check the result yourself before sending it.

Pull requests are squash-merged, so the title becomes the commit message on `main`. The site deploys automatically after the merge.

## License

By contributing, you agree that your code is licensed under [MIT](LICENSE) and your changes to the recommendations under [CC BY 4.0](data/LICENSE).
