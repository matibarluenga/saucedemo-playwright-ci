# BUG-003 – Checkout: an order can be completed with an empty cart

| Field               | Value                         |
| ------------------- | ----------------------------- |
| **Status**          | Open                          |
| **Severity**        | Medium                        |
| **Priority**        | Low                           |
| **Reproducibility** | Always                        |
| **Automated test**  | Not written yet               |
| **Business rules**  | [BR-06](../business-rules.md) |

## Environment

- **URL:** https://www.saucedemo.com
- **Browser:** Google Chrome version 159.0.8154.113
- **OS:** Microsoft Windows 11 Home

## Test data

- **User:** `standard_user`
- **Password:** `secret_sauce`
- **Cart:** empty

## Steps to reproduce

1. Go to https://www.saucedemo.com
2. Log in with username `standard_user` and password `secret_sauce`
3. Without adding any product, click the cart icon
4. Click **Checkout**
5. Enter any valid value in **First Name**, **Last Name** and **Zip/Postal Code**
6. Click **Continue**
7. Click **Finish**

## Expected result

An order must contain at least one product. The order cannot be completed with an empty cart.

## Actual result

- The checkout is not blocked and continues to **Checkout: Overview**, which lists no products and shows "Total: $0.00".
- After clicking **Finish**, the order is completed and the user sees "Thank you for your order!".

## Attachments

![Checkout overview with no products and a total of $0.00](img/BUG-003-01.png)
![Order completed with an empty cart](img/BUG-003-02.png)
