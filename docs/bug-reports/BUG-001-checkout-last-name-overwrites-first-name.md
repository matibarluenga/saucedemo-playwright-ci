# BUG-001 – Checkout: text entered in Last Name appears in First Name

> **Note:** SauceDemo plants this defect on purpose for the `problem_user` account so testers can practice. It is documented here as an example of how I write bug reports, not as a defect reported to Sauce Labs.

| Field               | Value                                                                                                                  |
| ------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| **Status**          | Open (known issue, covered by an automated test)                                                                       |
| **Severity**        | High: the checkout cannot be completed                                                                                 |
| **Priority**        | TBD (suggested: high)                                                                                                  |
| **Reproducibility** | Always                                                                                                                 |
| **Automated test**  | [`tests/ui/known-bugs.spec.ts`](../../tests/ui/known-bugs.spec.ts)                                                     |
| **Business rules**  | No rule covers this directly. Related: [BR-01](../business-rules.md) (last name is required, but it cannot be entered) |

## Environment

- **URL:** https://www.saucedemo.com
- **Browser:** Google Chrome 156.0.8078.80
- **OS:** Windows 11 Home

## Test data

- **User:** `problem_user`
- **Password:** `secret_sauce`

## Steps to reproduce

1. Go to https://www.saucedemo.com
2. Log in with username `problem_user` and password `secret_sauce`
3. Click **Add to cart** on any product (e.g. "Sauce Labs Bike Light")
4. Click the cart icon, then click **Checkout**
5. Enter `John` in **First Name**
6. Try to enter `Doe` in **Last Name**

## Expected result

First Name shows "John" and Last Name shows "Doe".

## Actual result

- The text typed in Last Name is written into First Name instead, replacing it one letter at a time. Only the last letter typed remains (`e`).
- Last Name stays empty.

## Attachments

**After step 5:** First Name shows "John".

![First Name filled with John](img/BUG-001-01.png)

**After step 6:** First Name shows only "e" and Last Name is empty.

![First Name overwritten with the last letter of Doe](img/BUG-001-02.png)

## Notes

- Not reproducible with `standard_user`.
