# Abdul Moueed Ahmad | Portfolio

Static HTML, CSS and JavaScript. Open `index.html` locally or serve the repository root with a static web server. There is no build step.

## Publishing

The site uses [the existing Vercel address](https://portfolio-jet-zeta-7iwyihnmdj.vercel.app/) at the domain root. If the production domain changes, update the social metadata, canonical URL, structured data and FormSubmit return URL in `index.html`, along with `robots.txt` and `sitemap.xml`.

Deploy the full site from the repository root. After publishing, check the following items.

- Open the homepage, follow the project links and download `resume.pdf`.
- Visit a missing path such as `/test/missing` to check the error page and return links.
- Verify `/robots.txt`, `/sitemap.xml` and `/og-image.png` on the production domain.
- Submit a test message through the contact form. Complete any FormSubmit activation steps and confirm the message reaches the inbox. The return page alone cannot confirm delivery.

## Maintenance

- Edit the project descriptions, contact details and structured data in `index.html`. The clinic request examples in `js/main.js` use fictional records and do not call a server.
- Update `resume.html` and print it to `resume.pdf` at A4 size with backgrounds on and browser headers and footers off.
- Edit `og-image.svg` and export `og-image.png` at 1200 by 630 pixels.
- Adjust the light and dark palettes at the top of `css/style.css`. Navigation collapses at 820px and the ID card changes to a horizontal layout at 700px.
- The contribution calendar uses the public GitHub Contributions API at github-contributions-api.jogruber.de. It caches results for 30 minutes per session. Repository links stay visible if the feed fails.
