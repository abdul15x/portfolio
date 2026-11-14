# Portfolio — Abdul Moueed Ahmad

## 📦 What's in this folder

| File | Purpose |
|---|---|
| `index.html` | Main portfolio page |
| `css/style.css` | Shared styles, design tokens, responsive breakpoints |
| `js/main.js` | Mobile menu, scroll spy, project filter, copy-email, scroll-linked hero portrait |
| `resume.html` | Screen + print résumé (A4) |
| `resume.pdf` | Downloadable résumé linked from the contact section |
| `404.html` | Custom error page (auto-detected by GH Pages / Vercel / Netlify) |
| `sitemap.xml` | SEO — helps Google index your pages |
| `robots.txt` | SEO — tells crawlers what to index |
| `avatar.png` | Hero portrait |
| `og-image.png` | 1200×630 social preview image |
| `README.md` | This file |

## ⚠️ Before you deploy — replace these

Search each file for `YOUR_` and replace:

- `YOUR_DOMAIN.com` (in `index.html` + `sitemap.xml` + `robots.txt`)
- `YOUR_FORMSPREE_ID` (contact form action in `index.html`)
- `YOUR_GA_MEASUREMENT_ID` (optional Google Analytics block in `index.html`)

Double-check these placeholders too:

- `abdulmoueedahmad@gmail.com` (in `index.html` + `resume.html`)
- `abdul15` (LinkedIn URL in `index.html` + `resume.html`)
- `abdul15x` (GitHub URL in `index.html` + `resume.html`)

## 🚀 Deploy

### Option A — Vercel (fastest)
1. Push this folder to a GitHub repo
2. Go to https://vercel.com/new → import repo → Deploy
3. Done. HTTPS + CDN + custom 404 all automatic.

### Option B — GitHub Pages
1. Push to a repo
2. Settings → Pages → Source: `main` branch → Save
3. Site live at `https://yourname.github.io/repo-name/`

### Option C — Netlify
1. Drag the folder into https://app.netlify.com/drop
2. Done.

## ✅ Post-deploy checklist

- [ ] Visit `/nonexistent` → your custom 404 shows
- [ ] Click "Download résumé" → PDF opens
- [ ] Submit the contact form → message arrives via Formspree
- [ ] Paste URL into https://www.opengraph.xyz → social card renders
- [ ] Paste URL into https://validator.schema.org → Person schema valid
- [ ] Visit `/sitemap.xml` → XML displays
- [ ] Visit `/robots.txt` → plain text displays
- [ ] Submit sitemap to Google Search Console
- [ ] Run Lighthouse (F12 → Lighthouse) → aim 95+ on all four

## 🎨 Design tokens

Edit the `:root` block in `css/style.css` to adjust the design system:

```css
--accent:#0F766E;          /* primary deep teal */
--accent-hover:#115E59;    /* darker teal for interactions */
--accent-deep:#134E4A;     /* dark teal for emphasis */
--accent-soft:#E6F4F1;     /* subtle teal tint for badges & chips */
--accent-pale:#F0F9F7;     /* light wash */
--bg:#F8FAFC;              /* slate-50 background */
--surface:#FFFFFF;         /* clean card background */
--ink:#17212B;             /* primary text */
--ink-soft:#475569;        /* slate-600 body text */
--muted:#64748B;           /* slate-500 secondary text */
--line:#E2E8F0;            /* slate-200 border */
--line-strong:#CBD5E1;     /* slate-300 strong border */
--focus-ring:rgba(15, 118, 110, 0.22); /* teal focus ring */
```

Everything flows from these vars — the whole site updates cleanly from these centralized design tokens.

## 📱 Responsive breakpoints

| Breakpoint | Layout |
|---|---|
| ≥1081px | 2-column hero, alternating project rows, 4-across writing, split contact board (2-column form fields) |
| 901–1080px | Project rows, writing 2-across, split contact board (2-column form fields); hero stacks below 1025px |
| 821–900px | Desktop nav, project rows, stacked contact board (2-column form fields) |
| 721–820px | Hamburger menu, project rows, stacked section headers |
| 601–720px | Hamburger menu, stacked project cards, 2-column form fields |
| ≤600px | 2×2 stats, single-column writing, stacked project cards and form fields |
| ≤480px | Compact hero profile card, 3+2 filter pills, full-width buttons below 400px |

### Projects section

Projects run as full-width editorial rows from 721px up: the media panel alternates sides, each card carries an index number, and the mockup straightens on hover. Below 721px every card stacks media-first. The filter toolbar sits above the list and swaps in the matching project; the live region keeps screen readers informed. Card entrance, hover lift and mock motion all collapse under `prefers-reduced-motion: reduce`. Printing hides the filter bar and visuals, leaving a clean text list.

### Contact section

The section opens with a standard heading block, then a two-card contact board. The deep slate panel holds availability, the direct email link, copy/résumé actions, a reply-time note and quick facts; the clean white form card sits beside it. Deep teal appears as a refined accent — highlighting key links, controls, and focus states. The board is side by side from 901px up and stacks below that. Entrance and availability motion is CSS-only and collapses to a static state under `prefers-reduced-motion: reduce`. Printing hides the form, availability chip, action buttons and decorative ring, keeping the heading, email, reply note and facts.

