# Grok-Powered Self-Healing for Flaky Tests

This sample implements the software factory pattern:

1. **User-story-level tests** live with the feature (`tests/shop.spec.ts` tagged `@US-101`, `@US-102`, `@smoke`).
2. **CI on every build** via GitHub Actions (`.github/workflows/playwright.yml`) — runs on PRs and main.
3. **Self-healing** with Grok as the agent.

## Using Grok to heal tests

When a test fails due to locator/wait issues:

1. Run tests locally or check the CI artifact.
2. Copy the failure log + relevant test snippet.
3. Prompt Grok (or a Grok-powered agent):
   - "The following Playwright test failed. Propose a minimal fix that only updates locators or waits. Do not change assertions or test logic. Prefer getByRole / getByText / data-testid."
4. Apply the suggested patch, re-run, and review before merging.

### Example prompt for Grok
```
Test failed with: TimeoutError: locator('button:has-text("Add to Cart")')
Current test:
await page.getByRole('button', { name: 'Add to Cart' }).first().click();

Suggest only a locator improvement. Keep the assertion the same.
```

### Official Playwright Healer
You can also run:
```bash
npx playwright init-agents --loop=claude
```
Then use Claude/VS Code, and have Grok review the proposed heals.

## Guardrails
- Only heal locators and waits.
- Human review required before merge.
- Prefer stable locators (roles, labels, test IDs) so healing is rare.

This keeps the factory fast while quality stays sustainable.
