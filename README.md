# Crystal Ecom Sample

Sample e-commerce site for listing crystal products (inspired by [crystalmountain.co.nz](https://crystalmountain.co.nz/)).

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
- `index.html` — product listing + simple cart
- `tests/shop.spec.ts` — US-101 (browse) and US-102 (add to cart) with tags
- `playwright.config.ts` — CI retries, traces, local webServer
- `.github/workflows/playwright.yml` — runs tests on every push/PR
- `SELF-HEALING.md` — how to use Grok to fix flaky tests

## CI
The GitHub Actions workflow runs the Playwright suite on every PR and on main, uploads the HTML report, and fails the check on test failures.

## Self-healing with Grok
See `SELF-HEALING.md`. When tests fail due to UI changes, prompt Grok with the failure + test snippet for a minimal locator/wait patch, then human-review before merging.
