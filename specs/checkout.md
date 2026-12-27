# Saucedemo Checkout: Required Fields and Order Totals

## Application Overview

Scope: the checkout required fields and order totals of https://www.saucedemo.com. Login, sorting, cart management, order completion and other areas are out of scope and appear only as setup.

Business rules (source of truth for expected results):
- First name, last name and postal code are required.
- A whitespace-only value counts as empty in first name, last name and postal code.
- Item total = sum of the item prices.
- Tax = 8% of the item total, rounded to cents.
- Total = item total + tax.

Starting state for every scenario: a fresh browser session after tests/seed.spec.ts (logged in as standard_user, on /inventory.html, cart empty). Each scenario is independent.

Observed on the live app while planning:
- Error messages: "Error: First Name is required", "Error: Last Name is required", "Error: Postal Code is required". The message is shown in an alert with a "Dismiss error" button.
- Only one error is shown at a time, checked in the order First Name, Last Name, Postal Code. The business rules do not define this order.

Known bug BUG-002: the app accepts a whitespace-only value in any of the three fields and continues to /checkout-step-two.html with no error. Scenarios 1.7, 1.8 and 1.9 keep the rule as the expectation, so they fail against the current app. Each one must use test.fail() referencing BUG-002.

Assumptions:
- For whitespace-only input, the expected message is the same as for an empty field. The rules do not define error wording.

Coverage limit: with the current catalogue prices (all end in .99), every order of 1 to 6 distinct products produces a tax that rounds up. Rounding down cannot be tested through the UI.

## Test Scenarios

### 1. Checkout

**Seed:** `tests/seed.spec.ts`

#### 1.1. Missing first name blocks checkout

**File:** `tests/ui/ai-agents/missing-first-name.spec.ts`

**Steps:**
  1. On /inventory.html, click 'Add to cart' on 'Sauce Labs Backpack'.
    - expect: The cart badge shows 1.
  2. Click the cart button, then click 'Checkout'.
    - expect: The URL is /checkout-step-one.html.
  3. Leave First Name empty, set Last Name to 'Doe' and Zip/Postal Code to '12345', and click 'Continue'.
    - expect: The URL stays /checkout-step-one.html.
    - expect: The error reads exactly 'Error: First Name is required'.

#### 1.2. Missing last name blocks checkout

**File:** `tests/ui/ai-agents/missing-last-name.spec.ts`

**Steps:**
  1. On /inventory.html, click 'Add to cart' on 'Sauce Labs Backpack'.
    - expect: The cart badge shows 1.
  2. Click the cart button, then click 'Checkout'.
    - expect: The URL is /checkout-step-one.html.
  3. Set First Name to 'Jane', leave Last Name empty, set Zip/Postal Code to '12345', and click 'Continue'.
    - expect: The URL stays /checkout-step-one.html.
    - expect: The error reads exactly 'Error: Last Name is required'.

#### 1.3. Missing postal code blocks checkout

**File:** `tests/ui/ai-agents/missing-postal-code.spec.ts`

**Steps:**
  1. On /inventory.html, click 'Add to cart' on 'Sauce Labs Backpack'.
    - expect: The cart badge shows 1.
  2. Click the cart button, then click 'Checkout'.
    - expect: The URL is /checkout-step-one.html.
  3. Set First Name to 'Jane' and Last Name to 'Doe', leave Zip/Postal Code empty, and click 'Continue'.
    - expect: The URL stays /checkout-step-one.html.
    - expect: The error reads exactly 'Error: Postal Code is required'.

#### 1.4. Order totals for one product

**File:** `tests/ui/ai-agents/order-totals-one-product.spec.ts`

**Steps:**
  1. Starting with an empty cart on /inventory.html, add 'Sauce Labs Backpack' to the cart.
    - expect: The cart badge shows 1.
  2. Click the cart button, click 'Checkout', enter First Name 'Jane', Last Name 'Doe', Zip/Postal Code '12345', and click 'Continue'.
    - expect: The URL is /checkout-step-two.html.
    - expect: Exactly one item is listed: Sauce Labs Backpack at $29.99, with quantity 1.
  3. Read the 'Price Total' block. Worked amounts: item total = 29.99; tax = 29.99 x 0.08 = 2.3992, rounded to 2.40 (truncation would wrongly give 2.39); total = 29.99 + 2.40 = 32.39.
    - expect: 'Item total: $29.99'
    - expect: 'Tax: $2.40'
    - expect: 'Total: $32.39'

#### 1.5. Order totals for two products

**File:** `tests/ui/ai-agents/order-totals-two-products.spec.ts`

**Steps:**
  1. Starting with an empty cart on /inventory.html, add 'Sauce Labs Backpack' and 'Sauce Labs Bike Light' to the cart.
    - expect: The cart badge shows 2.
  2. Click the cart button, click 'Checkout', enter First Name 'Jane', Last Name 'Doe', Zip/Postal Code '12345', and click 'Continue'.
    - expect: The URL is /checkout-step-two.html.
    - expect: Exactly two items are listed: Sauce Labs Backpack at $29.99 and Sauce Labs Bike Light at $9.99, each with quantity 1.
  3. Read the 'Price Total' block. Worked amounts: item total = 29.99 + 9.99 = 39.98; tax = 39.98 x 0.08 = 3.1984, rounded to 3.20 (truncation would wrongly give 3.19); total = 39.98 + 3.20 = 43.18.
    - expect: 'Item total: $39.98'
    - expect: 'Tax: $3.20'
    - expect: 'Total: $43.18'

#### 1.6. Order totals for all six products

**File:** `tests/ui/ai-agents/order-totals-six-products.spec.ts`

**Steps:**
  1. Starting with an empty cart on /inventory.html, add all six products to the cart: 'Sauce Labs Backpack' ($29.99), 'Sauce Labs Bike Light' ($9.99), 'Sauce Labs Bolt T-Shirt' ($15.99), 'Sauce Labs Fleece Jacket' ($49.99), 'Sauce Labs Onesie' ($7.99) and 'Test.allTheThings() T-Shirt (Red)' ($15.99).
    - expect: The cart badge shows 6.
  2. Click the cart button, click 'Checkout', enter First Name 'Jane', Last Name 'Doe', Zip/Postal Code '12345', and click 'Continue'.
    - expect: The URL is /checkout-step-two.html.
    - expect: Exactly six items are listed with prices $29.99, $9.99, $15.99, $49.99, $7.99 and $15.99, each with quantity 1.
  3. Read the 'Price Total' block. Worked amounts: item total = 29.99 + 9.99 + 15.99 + 49.99 + 7.99 + 15.99 = 129.94; tax = 129.94 x 0.08 = 10.3952, rounded to 10.40; total = 129.94 + 10.40 = 140.34.
    - expect: 'Item total: $129.94'
    - expect: 'Tax: $10.40'
    - expect: 'Total: $140.34'

#### 1.7. Whitespace-only first name blocks checkout

**File:** `tests/ui/ai-agents/whitespace-first-name.spec.ts`

**Known bug:** must use `test.fail()` referencing BUG-002.

**Steps:**
  1. On /inventory.html, click 'Add to cart' on 'Sauce Labs Backpack'.
    - expect: The cart badge shows 1.
  2. Click the cart button, then click 'Checkout'.
    - expect: The URL is /checkout-step-one.html.
  3. Set First Name to three spaces, Last Name to 'Doe' and Zip/Postal Code to '12345', and click 'Continue'.
    - expect: The URL stays /checkout-step-one.html.
    - expect: The error reads exactly 'Error: First Name is required'.

#### 1.8. Whitespace-only last name blocks checkout

**File:** `tests/ui/ai-agents/whitespace-last-name.spec.ts`

**Known bug:** must use `test.fail()` referencing BUG-002.

**Steps:**
  1. On /inventory.html, click 'Add to cart' on 'Sauce Labs Backpack'.
    - expect: The cart badge shows 1.
  2. Click the cart button, then click 'Checkout'.
    - expect: The URL is /checkout-step-one.html.
  3. Set First Name to 'Jane', Last Name to three spaces and Zip/Postal Code to '12345', and click 'Continue'.
    - expect: The URL stays /checkout-step-one.html.
    - expect: The error reads exactly 'Error: Last Name is required'.

#### 1.9. Whitespace-only postal code blocks checkout

**File:** `tests/ui/ai-agents/whitespace-postal-code.spec.ts`

**Known bug:** must use `test.fail()` referencing BUG-002.

**Steps:**
  1. On /inventory.html, click 'Add to cart' on 'Sauce Labs Backpack'.
    - expect: The cart badge shows 1.
  2. Click the cart button, then click 'Checkout'.
    - expect: The URL is /checkout-step-one.html.
  3. Set First Name to 'Jane', Last Name to 'Doe' and Zip/Postal Code to three spaces, and click 'Continue'.
    - expect: The URL stays /checkout-step-one.html.
    - expect: The error reads exactly 'Error: Postal Code is required'.
