# SauceDemo – Playwright E2E Test Suite

[![Playwright Tests](https://github.com/matibarluenga/saucedemo-playwright-ci/actions/workflows/playwright.yml/badge.svg)](https://github.com/matibarluenga/saucedemo-playwright-ci/actions/workflows/playwright.yml)

**[View the latest test report](https://matibarluenga.github.io/saucedemo-playwright-ci/)**: HTML report of the last run on `main`, published to GitHub Pages.

End-to-end UI test automation for [SauceDemo](https://www.saucedemo.com), a demo e-commerce site by Sauce Labs. The suite covers authentication and the full purchase flow, and runs automatically on GitHub Actions on every push and pull request.

## Tech stack

- [Playwright](https://playwright.dev) with TypeScript
- GitHub Actions for continuous integration
- Chromium (Desktop Chrome profile)

## Test coverage

**11 tests**: 9 regression tests, 1 known-bug test and 1 flaky-test case study. Playwright reports 12 because it also counts `tests/seed.spec.ts`, a setup test used by the AI agents.

### Login – `tests/ui/login.spec.ts`

| Scenario                     | Expected result                                                                       |
| ---------------------------- | ------------------------------------------------------------------------------------- |
| Successful login             | Redirects to the inventory page and shows the "Products" title                        |
| Invalid password             | Stays on the login page with a "do not match any user" error                          |
| Empty password               | Stays on the login page with "Password is required"                                   |
| Empty username               | Stays on the login page with "Username is required"                                   |
| Non-existent username        | Stays on the login page with a "do not match any user" error                          |
| Locked out user              | Stays on the login page with "Sorry, this user has been locked out."                  |
| Protected page without login | Accessing `/inventory.html` directly redirects to the login page with an access error |

The locked out scenario uses the user's valid password on purpose: SauceDemo validates credentials before checking the lockout, so an invalid password would return a credentials error and the lockout would never be tested.

### Purchase flow – `tests/ui/checkout.spec.ts`

A single end-to-end test that goes from login to order confirmation:

1. Logs in and verifies the cart starts empty
2. Stores the product price from the inventory and adds the product to the cart
3. Verifies the cart badge, the "Remove" button, and that the product and price appear in the cart
4. Completes the checkout information form
5. Verifies on the overview page that the price still matches the inventory, the payment, shipping and total sections are shown, and the item total includes the product price
6. Finishes the purchase and verifies the confirmation page and the "Thank you for your order!" message

The price is captured once and compared across the inventory, cart and overview pages to detect inconsistencies between screens.

### Known bugs – `tests/ui/known-bugs.spec.ts`

| Bug | Scenario | Bug report |
| --- | -------- | ---------- |
| BUG-001 | `problem_user` types a last name at checkout and it ends up in First Name | [BUG-001](docs/bug-reports/BUG-001-checkout-last-name-overwrites-first-name.md) |

Each test asserts the **expected** behavior and is marked with `test.fail()`, so it shows as "expected to fail" and the pipeline stays green. If the bug gets fixed, the test starts passing, Playwright flags it, and that is the signal to remove `test.fail()` and close the report.

### Flaky test case study – `tests/ui/flaky-demo.spec.ts`

A test that was flaky on purpose, diagnosed with the trace viewer and fixed: it checked the inventory title with `isVisible()`, which does not wait, while the title appeared late in about half of the runs. The fix replaces it with the web-first assertion `toBeVisible()`, verified with 20 runs in a row and no retries.

The full write-up (symptom, trace, root cause, fix and verification) is in [FLAKY-001](docs/flaky-tests/FLAKY-001-inventory-title-checked-too-early.md). The commit history shows the broken test and the fix as separate commits.

### Checkout validations – `tests/ui/ai-agents/`

| Scenario           | Expected result                                                       |
| ------------------ | --------------------------------------------------------------------- |
| Missing first name | Stays on the information page with "Error: First Name is required"    |

This is the first of the 9 tests in the [checkout test plan](specs/checkout.md). See [AI-assisted workflow](#ai-assisted-workflow).

## AI-assisted workflow

I used [Playwright Test Agents](https://playwright.dev/docs/test-agents) with Claude Code to practice AI-assisted testing on the checkout. The agents propose, and I set the rules, review and decide.

| Step      | What the AI did                                  | What I did                                                                                            |
| --------- | ------------------------------------------------ | ----------------------------------------------------------------------------------------------------- |
| Plan      | The planner explored the app and drafted a plan  | Defined the [business rules](docs/business-rules.md), split combined tests and corrected an assumption |
| Generate  | The generator wrote the first test               | Reviewed the code and changed the expected message to confirm that the test can fail                  |
| Heal      | The healer proposed a fix for a failing test     | Checked the cause of the failure before accepting the change                                          |
| Report    | Drafted the bug reports, using a `bug-report` skill for BUG-003 | Reproduced each bug manually and set severity and priority                             |

Current status, open bugs and risks are in the [checkout test summary](docs/test-reports/checkout-summary.md).

## Project structure

```
.
├── .github/workflows/playwright.yml   # CI pipeline
├── pages/                             # Page Objects (one class per page)
├── specs/                             # Test plans
├── tests/
│   ├── seed.spec.ts                   # Starting point for the AI agents
│   └── ui/
│       ├── ai-agents/                 # Tests generated with AI agents and reviewed
│       ├── login.spec.ts              # Authentication scenarios
│       ├── checkout.spec.ts           # End-to-end purchase flow
│       ├── known-bugs.spec.ts         # Known bugs, marked with test.fail()
│       └── flaky-demo.spec.ts         # Flaky test case study (fixed)
├── docs/
│   ├── business-rules.md              # Rules used as expected results
│   ├── bug-reports/                   # Bug reports with screenshots
│   ├── test-reports/                  # Test summaries
│   └── flaky-tests/                   # Flaky test write-ups
├── .claude/                           # AI agents and bug-report skill
├── playwright.config.ts               # Base URL, test id attribute, browsers, retries
├── .gitattributes                     # Line ending normalization (LF)
└── tsconfig.json
```

Tests are grouped by type in folders (`ui/`) and by feature in files (`<feature>.spec.ts`), so new test types such as API tests can be added in their own folder.

## Test design decisions

- **Locators:** elements are located with `getByTestId`, mapped to SauceDemo's `data-test` attributes in `playwright.config.ts`. A CSS class is used only where the site does not expose a `data-test` attribute (the cart item container).
- **Assertions:** negative login tests assert that the user stays on the login page and that the exact error message is displayed. The error message is the assertion that proves the login was rejected.
- **Waiting:** assertions use web-first matchers such as `toBeVisible()` and `toHaveText()`, which retry until the page is ready. There are no fixed waits (`waitForTimeout`). See [FLAKY-001](docs/flaky-tests/FLAKY-001-inventory-title-checked-too-early.md) for what goes wrong otherwise.
- **Isolation:** each test runs in a fresh browser context, so tests do not share session or cart state and can run in any order.

## Running locally

Requirements: Node.js (LTS) and npm.

```bash
git clone https://github.com/matibarluenga/saucedemo-playwright-ci.git
cd saucedemo-playwright-ci
npm ci
npx playwright install chromium
npx playwright test
```

Open the HTML report of the last run:

```bash
npx playwright show-report
```

## Continuous integration

The workflow in `.github/workflows/playwright.yml` runs on every push and pull request to `main`, and can also be started manually from the Actions tab (**Run workflow**).

The pipeline:

1. Runs on a pinned `ubuntu-24.04` runner for reproducible builds
2. Installs dependencies with `npm ci` and the Chromium browser
3. Runs the full test suite (with up to 2 retries on CI, so flaky tests become visible in the report)
4. Reports failures as annotations on the run page
5. Uploads the HTML report as the `playwright-report` artifact, kept for 30 days
6. On `main`, publishes the same report to [GitHub Pages](https://matibarluenga.github.io/saucedemo-playwright-ci/), so the latest results can be viewed without downloading anything

## Known issues / Bug reports

Bugs found while testing SauceDemo, documented with steps, expected vs actual result and screenshots.

- [BUG-001 – Checkout: text entered in Last Name appears in First Name](docs/bug-reports/BUG-001-checkout-last-name-overwrites-first-name.md) (`problem_user`, severity high, covered by an automated test)
- [BUG-002 – Checkout: whitespace-only values are accepted in required fields](docs/bug-reports/BUG-002-checkout-accepts-whitespace-only-values.md) (`standard_user`, severity medium)
- [BUG-003 – Checkout: an order can be completed with an empty cart](docs/bug-reports/BUG-003-checkout-can-be-completed-with-empty-cart.md) (`standard_user`, severity medium)

SauceDemo plants BUG-001 on purpose for `problem_user`. BUG-002 and BUG-003 break [rules I defined for practice](docs/business-rules.md), not official SauceDemo requirements. All of them are documented here as work samples.

## Roadmap

- [x] Refactor to the Page Object Model
- [ ] Automate the remaining 8 tests of the checkout plan
- [ ] Data-driven tests for the negative login scenarios
- [ ] Cross-browser execution (Firefox and WebKit)
- [ ] Environment variables for credentials with dotenv
