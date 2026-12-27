# BUG-002 – Checkout: whitespace-only values are accepted in required fields

| Field               | Value                                                                                             |
| ------------------- | ------------------------------------------------------------------------------------------------- |
| **Status**          | Open                                                                                              |
| **Severity**        | Medium                                                                                            |
| **Priority**        | Medium                                                                                            |
| **Reproducibility** | Always                                                                                            |
| **Automated test**  | Not written yet (planned in [`specs/checkout.md`](../../specs/checkout.md), scenarios 1.7 to 1.9) |
| **Business rules**  | [BR-01](../business-rules.md), [BR-02](../business-rules.md)                                      |

## Environment

- **URL:** https://www.saucedemo.com
- **Browser:** Google Chrome version 159.0.8154.113
- **OS:** Microsoft Windows 11 Home

## Test data

- **User:** `standard_user`
- **Password:** `secret_sauce`
- **Whitespace-only value:** three spaces

## Steps to reproduce

1. Go to https://www.saucedemo.com
2. Log in with username `standard_user` and password `secret_sauce`
3. Click **Add to cart** on any product (e.g. "Sauce Labs Backpack")
4. Click the cart icon, then click **Checkout**
5. Enter three spaces in **First Name**, `Last Name` in **Last Name** and `12345` in **Zip/Postal Code**
6. Click **Continue**
7. Repeat steps 1 to 6 with the three spaces in **Last Name** only, then in **Zip/Postal Code** only, using `Jane` as the first name

## Expected result

A whitespace-only value counts as empty. The user stays on `/checkout-step-one.html` and sees the error for that field:

- **First Name:** "Error: First Name is required"
- **Last Name:** "Error: Last Name is required"
- **Zip/Postal Code:** "Error: Postal Code is required"

## Actual result

- The whitespace-only value is accepted in each of the three fields and no error is shown.
- The checkout continues to `/checkout-step-two.html`.

## Attachments

![Three spaces in blank](img/BUG-002-01.png)
![After pressing Continue](img/BUG-002-02.png)

## Notes

- Leaving any of the three fields completely empty shows the correct error.
- The checkout also continues to step two when all three fields contain only spaces.
