# Abdul Moueed Ahmad | Portfolio

Static HTML, CSS and JavaScript. Open `index.html` locally or serve the repository root with a static web server. There is no build step.

## Publishing

GitHub Pages publishes the repository root from `main` to [the portfolio](https://abdul15x.github.io/portfolio/). Commit the site files including `festivalmint.jpg`, push to `origin main` and check the Pages workflow in Actions. No environment variables or build commands are required. If the production address changes, update the metadata in `index.html`, the base path in `404.html`, `robots.txt` and `sitemap.xml`.

Include all five `bti-*.png` files, `festivalmint.jpg` and the four photos in `images/algorand/` in the published files. The fellowship preview uses photos from [Algorand Pakistan’s event post](https://lnkd.in/p/d4MSe3hF) so it can display even when LinkedIn embeds are blocked. After publishing, check the following items.

- Open the homepage, follow the project links and download `resume.pdf`.
- Open `/portfolio/#n8n` over HTTP and test the inline reader and download. Publish `js/pdf-reader.js`, `n8n-walkthrough.pdf` and `vendor/pdfjs/` together. The reader uses the minified browser and worker modules from pdfjs-dist 5.4.624 with their Apache 2.0 license.
- Open `/portfolio/#bti` and verify the case study expands and the explanation screenshot opens at full size.
- Visit a missing path such as `/test/missing` to check the error page and return links.
- Check `sitemap.xml` and `og-image.png` under the project path. Crawlers read robots.txt at the host root, outside this project path.
- Activate FormSubmit from the recipient inbox. The JavaScript form uses the AJAX endpoint and the HTML form provides a standard POST fallback. Verify delivery in the inbox after activation. Provider acceptance alone cannot confirm delivery.

## Maintenance

- Edit the project descriptions, contact details and structured data in `index.html`. The clinic request examples in `js/main.js` use fictional records and do not call a server.
- Update `resume.html` and print it to `resume.pdf` at A4 size with backgrounds on and browser headers and footers off.
- Edit `og-image.svg` and export `og-image.png` at 1200 by 630 pixels.
- Include both certificate previews in the published assets, `images/learning-docker.jpg` and `images/blockchain-developer-training.jpg`.
- Adjust the light and dark palettes at the top of `css/style.css`. Navigation collapses at 960px and the ID card changes to a horizontal layout at 700px.
- The contribution calendar uses the public GitHub Contributions API at github-contributions-api.jogruber.de. It caches results for 30 minutes per session. Repository links stay visible if the feed fails.
