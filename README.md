# Black Friday Deal Finder

[![make.fun · black-friday-deal-finder-01](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![rank](https://make.fun/badge/black-friday-deal-finder-01/hakkimodz/black-friday-deal-finder-01/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![reward](https://make.fun/badge/black-friday-deal-finder-01/hakkimodz/black-friday-deal-finder-01/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)

Twenty real Black Friday and Cyber Monday deals, found and price-checked on 28 November 2026 — searchable and filterable by category, store and discount, with an honest verdict on whether each deal is really a deal. Entry for make.fun competition `black-friday-deal-finder-01`, $250 in USDC.

## The site

`app/` is a static site: open `app/index.html` in a browser (or `node serve.ts`, then http://localhost:8080). No build step, no network requests at runtime — every deal lives in `app/data.js`, and each deal links out to its store.

- **Search** by product, store or category; **filter** by category, store, verdict and minimum discount; **sort** by biggest % off, biggest $ saved, lowest price or name.
- **Verdict badges**: All-time low · Lowest of the year · Deep discount (40%+ off) · Solid deal (20–39% off) · Modest discount (under 20% off). The Switch 2 bundle, for example, is honestly flagged as only 9% off.
- **Deal pages** show the sale price, usual price, amount saved, when the price was checked and where it was read.

## How the deals were checked

All twenty prices were read on 28 November 2026 from live store pages and same-day deals roundups: 9to5Toys, CNN Underscored, Thurrott, The Shortcut, Miles to Memories, and live price checks on Best Buy, Walmart and Target pages. Each deal records its store link, sale price, usual price, check time (2026-11-28T11:00:00Z) and source in `app/data.js`. See `dossier.md` for the full method and sources.

## Run it

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

This validates the deals, copies `app/` and `screenshots/` to `out/` and writes `out/dossier.json` (in the grader it goes to `/output`). Node 22 standard library only, no network.
