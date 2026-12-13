# Untranslated Feelings / 名もなき感情の処方箋

Find words for feelings that have no name, and get a calm night-sky “prescription card”
(name · nuance · gentle prescription · one small step for tonight). EN / 日本語.
100% static and client-side — no server code, no paid APIs, no network calls from scripts (`connect-src 'none'`).
The only outside request is the rounded font **Zen Maru Gothic** (SIL OFL) from Google Fonts; nothing the user types is sent.
To self-host it instead, put the woff2 files in `public/assets/fonts/`, add `@font-face` rules to `styles.css`,
and remove the Google Fonts `<link>` tags and domains from the CSP in `index.html`.

## Structure

```
wrangler.jsonc            Cloudflare Workers static-assets config (serves ./public)
public/
  index.html              The app (single page)
  404.html                Not-found page
  robots.txt, sitemap.xml SEO files (point to the live URL)
  _headers                Security headers
  assets/
    config.js             ★ All links, product names, prices, CTA text, hashtags, SITE_URL
    feelings.js           24 feelings × EN/JA (label, name, nuance, prescription, action, keywords) + categories/moods
    i18n.js               EN/JP toggle (default EN, remembered, ?lang=ja works)
    card.js               Canvas card renderer (1080×1350 PNG, 3 themes: Midnight / Constellation / Moonrise)
    sky.js                Slow, dim starfield background (respects prefers-reduced-motion)
    app.js                Finder, free-text matching, card actions (PNG, copy, X, Web Share)
    styles.css            Night-sky design tokens
```

## Edit links and products

Everything monetization-related is in **`public/assets/config.js`** — `PRODUCTS` (url, name, desc, cta, price),
`CARD_LINK_PRODUCT` / `CARD_LINK_TEXT` (the link under the card) and `HASHTAGS`. No other file needs editing.

## Public URL

Live at **https://untranslated-feelings.yulietada.workers.dev**

A custom domain is planned but not live yet (as of 2026-12-13 the domain does not resolve in DNS).
Switch to it with the command below only after it opens in a browser.

The URL (no trailing slash) is set in `public/assets/config.js` (`SITE_URL`, used for share links),
`public/index.html` (canonical, og:url, JSON-LD), `public/robots.txt` and `public/sitemap.xml`.
To move to a new domain, replace it in those four files at once (PowerShell, from the repo root):

```powershell
$old = 'https://untranslated-feelings.yulietada.workers.dev'; $new = 'https://example.com'; Get-ChildItem public -Recurse -Include *.html,*.js,*.txt,*.xml | ForEach-Object { $c = [IO.File]::ReadAllText($_.FullName); if ($c.Contains($old)) { [IO.File]::WriteAllText($_.FullName, $c.Replace($old, $new)) } }
```

## Run locally

Any static server pointed at `public/` works, e.g. `npx serve public` or `npx wrangler dev`.

## Deploy (Cloudflare Workers, free)

- CLI: `npx wrangler deploy`
- Git: Cloudflare dashboard → Workers & Pages → Create → Import a repository → build command empty, deploy command `npx wrangler deploy`.

## Add a feeling

Append an object to `UF_FEELINGS` in `feelings.js` (both `en` and `ja`). The card number is its position in the list.

## Care note

The cards are words of comfort, not medical or psychological advice. The footer points people to trusted people / local support lines.
