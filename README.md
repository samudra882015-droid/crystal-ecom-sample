# Crystal Ecom Sample

Sample e-commerce site for listing crystal products (inspired by [crystalmountain.co.nz](https://crystalmountain.co.nz/)).

**Live demo:** https://samudra882015-droid.github.io/crystal-ecom-sample/

Demonstrates a **software factory** approach:
- User-story-level Playwright tests that ship with the feature
- GitHub Actions CI that runs on every PR and main build
- Grok as the agent for diagnosing and healing flaky tests (locator/wait fixes only)

## Quick start

```bash
npm install
npx playwright install --with-deps
npm start          # serves the site at http://localhost:3000
npm test           # run all tests
npm run test:smoke # only @smoke
```

## Structure
Plain HTML/CSS/vanilla JS, no framework and no build step; served as static files by `http-server`.

| Route | File | Story |
|---|---|---|
| `/` | `index.html` | US-101/102/105/110 home: header nav, hero, product grid, Add to Cart |
| `/product/?id=<id>` | `product/index.html` | US-111 product detail page (static-host equivalent of `/product/:id`) |
| `/cart/` (also `/cart`) | `cart/index.html` | US-112 cart page |
| `/checkout/` (also `/checkout`) | `checkout/index.html` | US-113 checkout (demo payment, nothing is processed) |

Shared code:
- `assets/js/store.js` — product catalogue, cart (persisted in `localStorage` as `[{ id, qty }]`), header cart count, deterministic shipping (Standard $5.00 / Express $15.00)
- `assets/js/home.js`, `pdp.js`, `cart.js`, `checkout.js` — one script per page
- `assets/css/styles.css` — shared styles

Tests (one spec per story, tagged with the Playwright `tag` option):
- `tests/shop.spec.ts` — US-101 (browse), US-102 (add to cart)
- `tests/home-navigation.spec.ts` — US-105 home navigation
- `tests/us110-home.spec.ts` — `@US-110 @home`
- `tests/us111-pdp.spec.ts` — `@US-111 @pdp`
- `tests/us112-cart.spec.ts` — `@US-112 @cart`
- `tests/us113-checkout.spec.ts` — `@US-113 @checkout`
- `@smoke` marks the key happy paths (`npm run test:smoke`)

Other files:
- `playwright.config.ts` — CI retries, traces, local webServer
- `.github/workflows/playwright.yml` — runs tests on every push/PR
- `SELF-HEALING.md` — how to use Grok to fix flaky tests

## CI
The GitHub Actions workflow runs the Playwright suite on every PR and on main, uploads the HTML report, and fails the check on test failures.

## Self-healing with Grok
See `SELF-HEALING.md`. When tests fail due to UI changes, prompt Grok with the failure + test snippet for a minimal locator/wait patch, then human-review before merging.
