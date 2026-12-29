# Moving this to your organization

This workbook was made so that a school or nonprofit can take it over. The license lets you use and change it for free. Please keep the license file.

## Try it first

Everything can be tried on the live site with no setup. The Impact page has a preview with made-up numbers.

## Two ways to take it over

- **Fork it** if you want your own version. The original stays where it is.
- **Transfer it** if you want to own the project itself. The owner does this in the repository's settings on GitHub. Issues and history move too, and GitHub redirects the old repository links. The website address changes, so reprint any QR codes.

## Then change these

1. `js/config.js`: the site name, who runs it, and the links.
2. `metrics-worker/wrangler.toml`: `ALLOWED_ORIGIN`, if you use metrics. Set up your own Cloudflare account, so that your organization holds the data. See [METRICS.md](METRICS.md).
3. `index.html` and `manifest.webmanifest`: the title and description.
4. `README.md`: the links.
5. Run `python tools/make_qr.py https://your-address/` for new QR codes.

To publish on GitHub Pages: **Settings > Pages > Deploy from a branch > main > / (root)**.

## Questions to settle before using it with students

- Do the eight chapters match what your students are learning? Which should come first?
- Do the examples fit? Prices are in dollars and distances in kilometers.
- Is the reading level right? Do you need another language? The text is in `js/chapters/`, `js/app.js`, `js/quiz.js` and `js/models.js`.
- Who will check the math and wording when something changes?
- Do you want metrics on at all? Who may see them, and who has checked your local privacy rules?
- Which teacher will try it first, and how will they send feedback?
