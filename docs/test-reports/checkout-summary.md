# Checkout – Test summary

**Date:** 2026-12-27
**Test plan:** [specs/checkout.md](../../specs/checkout.md)
**Business rules:** [docs/business-rules.md](../business-rules.md)

## Scope

Checkout required fields and order totals on SauceDemo, using `standard_user` on Chrome. The empty cart was also checked manually.

## Results

| Area                          | Planned tests | Automated | Status                               |
| ----------------------------- | ------------- | --------- | ------------------------------------ |
| Required fields (BR-01)       | 3             | 1         | Missing first name: passed           |
| Order totals (BR-03 to BR-05) | 3             | 0         | Pending                              |
| Whitespace values (BR-02)     | 3             | 0         | Tested manually: failed, see BUG-002 |
| Empty cart (BR-06)            | Not in plan   | 0         | Tested manually: failed, see BUG-003 |

1 of the 9 planned tests is automated.

## Open bugs

| Bug | Severity | Priority |
| --- | -------- | -------- |
| [BUG-002 – Whitespace-only values are accepted](../bug-reports/BUG-002-checkout-accepts-whitespace-only-values.md) | Medium | Medium |
| [BUG-003 – An order can be completed with an empty cart](../bug-reports/BUG-003-checkout-can-be-completed-with-empty-cart.md) | Medium | Low |

**Known issue from before this cycle:** [BUG-001 – Text entered in Last Name appears in First Name](../bug-reports/BUG-001-checkout-last-name-overwrites-first-name.md) (severity high). It blocks the checkout, but only for `problem_user`, an account where SauceDemo plants defects on purpose. It is covered by an automated test.

## Risks

- Order totals have not been tested against the 8% tax rule, so a wrong charge could go unnoticed.
- Orders can be created without a valid name or postal code, or without products.
- Only Chrome was tested.

## Recommendation

**No-go for now.** BUG-002 and BUG-003 do not stop a customer from buying, but the order totals must be tested before a release because they affect what the customer pays.
