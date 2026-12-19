# FLAKY-001: Inventory title checked before it was visible

**Test:** `tests/ui/flaky-demo.spec.ts`
**Type:** timing (the assertion ran before the page was ready)
**Status:** fixed

> This is a portfolio exercise. SauceDemo is not slow, so the delay was simulated on purpose with `page.addInitScript()`: in about half of the logins, the inventory title stays hidden for 1.5 seconds. The goal was to practice the full process: detect a flaky test, diagnose it with the trace viewer, fix the root cause and prove the fix.

## Symptom

The test logs in and checks that the "Products" title is visible. Run 10 times with retries enabled, the same code gave different results:

```bash
npx playwright test flaky-demo --repeat-each=10 --retries=2
```

| Result | Runs | Meaning |
| ------ | ---- | ------- |
| Passed | 5 | Passed on the first attempt |
| Flaky | 4 | Failed at least once, then passed on a retry |
| Failed | 1 | Failed all 3 attempts |

The one failed run shows that retries do not fix a flaky test. They only make the failure less likely, so sooner or later it breaks the pipeline with no code change.

## Diagnosis

**1. The error.** It shows what failed, not why:

```
Error: expect(received).toBe(expected)

Expected: true
Received: false

> 31 |   expect(await inventoryPage.title.isVisible()).toBe(true);
```

`expect` only received a boolean, so it could not tell whether the title was missing, hidden, wrongly located or late.

**2. Ruling out with the steps that passed.** The previous line, `await expect(page).toHaveURL("/inventory.html")`, passed. So the login worked and the inventory page had loaded.

**3. The trace.** `trace: "retain-on-failure"` kept the trace of every failed attempt, including the first one. In the snapshot of the `isVisible` step:

- The title was not visible on screen.
- In the DOM, `<span class="title" data-test="title">Products</span>` was there, with the right text and the `data-test` attribute the locator uses. So the element existed and the locator was correct.
- A CSS rule, `[data-test="title"] { visibility: hidden; }`, was active at that moment. That is the simulated delay.

## Root cause

`isVisible()` does not wait. It checks the element once and returns right away. When the title appeared 1.5 seconds after the login, the check had already run and returned `false`.

## Fix

Replace the one-time check with a web-first assertion, which retries until the condition is met or the timeout expires (5 seconds by default):

```ts
// Before: checks once, at that exact moment
expect(await inventoryPage.title.isVisible()).toBe(true);

// After: retries until the title is visible
await expect(inventoryPage.title).toBeVisible();
```

The key difference: `expect` now receives the locator, not a value, so it can look for the element again on each retry. No fixed wait (`waitForTimeout`) was added: it would slow every run and still fail whenever the app took longer than the wait.

## Verification

Run 20 times with retries turned off, so a flaky test cannot pass on a second attempt:

```bash
npx playwright test flaky-demo --repeat-each=20 --retries=0
```

Result: **20 passed**. Before the fix, each run had about a 50% chance of failing, so 20 passes in a row by luck is practically impossible.

## Takeaways

- **Retries detect flaky tests, they don't fix them.** Playwright reports a test that passes on retry as *flaky*, which is the signal to investigate.
- **`retain-on-failure` keeps the evidence.** It records every attempt and keeps the failed ones. With `on-first-retry`, the first failed attempt would have no trace.
- **Methods like `isVisible()`, `count()` and `textContent()` don't wait.** To wait for a state, use an assertion: `toBeVisible()`, `toHaveCount()`, `toHaveText()`.
