# Project notes

freecode reads this file before every change. Add anything it should always remember about this project.

**This repo is the Frequency Oasis store — a static 57-product storefront.** The compressor app is finished and archived (see the bottom section). Do not reintroduce it here.

## Frequency Oasis store (repo root)
- **The workspace root IS the store.** No `store/` subfolder, no build step, no `node_modules`. `index.html`, `styles.css`, `app.js`, `products.js`, `sw.js`, `manifest.webmanifest`, icons, self-hosted fonts, 57 cover JPEGs, `.nojekyll` for Pages.
- **The compressor is closed.** Its source is archived in `downloads/oasis-compressor-source.zip` (`oasis-compressor/` folder, 65 files) and its flat build in `downloads/oasis-compressor-flat.zip`. It is no longer in the repo root and must not come back without the owner asking. Nothing in the store links to it.
- **Catalogue mirrors all 57 live Gumroad products**, in Gumroad's display order. Two scripts: `python3 scripts/scrape-gumroad.py` (writes `/tmp/gumroad.json`, then `/tmp/gumroad2.json` with category/tagline/slug derived) then `python3 scripts/gen-catalogue.py` (writes `products.js` at the root).
- **Scraping all 57:** the profile server-renders only 9 of 57. The rest come from `GET /products/search?sort=page_layout&user_id=<creator_profile.external_id>&section_id=<sections[0].id>&from=N` with an `X-Requested-With` header. Both ids are read from the page payload, not hardcoded. `?page=N` is ignored; the sitemap 404s.
- Real permalinks are required (`/l/<permalink>`); guessed slugs 404. Detail pages embed product JSON in a `data-page` attribute (HTML-escaped) and need a desktop Chrome UA. Gumroad rate-limits with 429 — space requests ~0.35 s and retry with backoff; 21 of 57 lost descriptions on the first pass and needed a retry loop.
- `/tmp/gumroad2.json` is scrape output, not project source — a fresh sandbox will not have it. `gen-catalogue.py` exits with instructions if it is missing. `products.js` is committed and complete, so the store runs without re-scraping.
- `META` in the generator maps permalink → (slug, category, tagline) and is the only hand-maintained part. It exits loudly on an unmapped or stale permalink, or a duplicate slug. Slugs are short (`?p=cryogenic-bleed`) — never change one after sharing.
- Categories (name match beats body text): Drums 14, Instruments 12, Tone 10, Mix 8, Space 6, Vocals 4, Samples 3, plus 12 free and 9 filters incl. "All". "Free" is a price filter, not a category, so `app.js` keeps it in the row even though no product uses it as `category`.
- **Search** (`#search`) matches name, tagline, category, summary and full description; all words required; 110 ms debounce; Escape clears. `#result-count` reads "57 products" / "11 of 57 match “reverb”" / "14 Drums".
- **Deep links:** `index.html?p=<slug>` opens that product's sheet directly via `productFromHash()` at the end of `app.js` (must stay after `openSheet`). Opening a card writes `?p=`, closing clears it, via `history.replaceState`. All 57 verified.
- **Share preview:** `og-cover.jpg` (1200×630) plus `og:*` / `twitter:*` meta, now saying 57. Paths are relative (`./og-cover.jpg`); if previews do not appear on a custom domain, make them absolute.
- **Full product copy:** every Gumroad paragraph is kept (it used to cap at 6 and drop feature lists). `#sheet-desc` scrolls itself (26vh) with `white-space: pre-line` so Gumroad's hard line breaks survive; `.is-clipped` fades only on real overflow.
- **Sheet height:** `.sheet` has `max-height: 100dvh; overflow-y: auto` — long descriptions were pushing the send buttons off an 844 px phone screen. The copy-link control is a real tap target (0.8 rem on phones), not 9.9 px uppercase.
- **Prices are USD** (`SITE.currency = "USD"`, `$`, footer "Prices in US dollars"). `priceLabel()` still formats ZAR via `Intl` if a product or the site sets `currency: "ZAR"`.
- **Two commerce routes on every paid card:** "Order by EFT" (manual EFT, order sheet) and "Buy on Gumroad" (direct checkout). Free products get "Get it free" and no Gumroad button.
- **Order sheet** shows full description, price, WhatsApp + email buttons, and an "Or check out on Gumroad" link (`#sheet-buy`). The message includes `Listing: <gumroad url>` so an order can be matched to the product.
- Cover art: 57 `c-<permalink>.jpg`, max 720 px wide, `-q:v 4`. Category chip on the cover is a dark 78 %-opacity plate with a hairline border — bare text was unreadable on real artwork.
- Layout: single column below 600 px (cover 200 px, price + both buttons on one row at 390 px), 3 columns at 382 px on desktop. No horizontal overflow at 390 px or 1365 px.
- `sw.js` is `frequency-oasis-store-v6`; precaches the shell and `og-cover.jpg`.
- **Deploy:** `.github/workflows/deploy.yml` uploads the repo root to GitHub Pages (static, no install/build). One-time: Settings → Pages → Source: GitHub Actions. Works for `frequencyoasis.github.io` and for a repo subfolder, because every path is relative.
- Verified in Chromium 2026-12-07: 57 cards, search, all 9 filters with correct counts, all 57 deep links, all 57 order sheets (paragraphs present, buttons on screen, correct free/paid labels and Gumroad hrefs), link copy, Escape close, phone + desktop. The rebuilt ZIP was re-extracted and served from a clean directory: 73 files, 0 subfolders, all assets 200.
- **Contact — one inbox per company, never shared.** `SITE.email` (orders) is `frequencyoasis@astermail.org`. `SITE.group`: Frequency Oasis `frequencyoasis@astermail.org`, Audio Hospital `audiohospital@tutamail.com`, PixelProTech `pixelprotechsolutions@proton.me`. The live Gumroad profile still displays `audiohospital@tutamail.com` as store contact.
- **WhatsApp:** `SITE.whatsapp = 27754470459` (`075 447 0459`). The old line `065 197 1461` was **banned by WhatsApp over cash-send disputes** — never restore it, and do not reuse it in any other project.
- **Outstanding (owner decisions):** confirm `frequencyoasis@astermail.org` is the orders inbox; choose repo `frequencyoasis.github.io` (clean root) vs a subfolder; choose whether to show ZAR beside USD. Deliverable formats stay unknown (`file_summaries` only returned `['product','options']`), so `format` stays unset.
- **Hand-off:** there is deliberately NO zip inside the project — the workspace download already exports the store root, and a zip inside it would just nest a duplicate. If a standalone zip is ever needed, build it with Python's `zipfile` (no `zip` binary on this box) and keep it outside the project tree.
- **Download button:** exports the project root, which is now the store only — no `downloads/`, no compressor archive, no `node_modules`. If the owner ever receives compressor files again, something was copied back into the tree.

## Compressor (archived — do not revive)
- Closed at the owner's instruction; the owner's words: "stop the compressor, we work based store".
- Source archive lives OUTSIDE this project: `/home/ubuntu/compressor-archive/oasis-compressor-source.zip` (one `oasis-compressor/` folder, 65 files incl. `src/`, `flat/`, `package.json`) and `/home/ubuntu/compressor-archive/oasis-compressor-flat.zip` (23 files). They were moved out of `downloads/` on purpose: the workspace download exports the whole project, so any compressor file inside it would land in the owner's store ZIP.
- It was once the workspace root. It is not any more: its `index.html`, Vite/Bun config, `src/`, `public/`, `flat/` and Pages workflow were removed so the download button exports the store.
- Ten-chapter compression course, working feed-forward peak compressor, phase-locked A/B bypass, ear-training trials, all synthesised in the browser. Stack was Vite+ / React 19 / TypeScript / Bun with self-hosted fonts.
- Restoring it means unzipping the archive into its own separate repo — never back into this one.

