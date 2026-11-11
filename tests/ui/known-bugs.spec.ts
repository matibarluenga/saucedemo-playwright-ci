import { test, expect } from "@playwright/test";
import { LoginPage } from "../../pages/LoginPage";
import { InventoryPage } from "../../pages/InventoryPage";
import { CartPage } from "../../pages/CartPage";
import { CheckoutInfoPage } from "../../pages/CheckoutInfoPage";

/**
 * Known bugs: each test asserts the EXPECTED behavior and is marked with
 * test.fail(), so Playwright reports it as "expected to fail" and CI stays green.
 * If the bug is ever fixed, the test passes, Playwright marks it as failed,
 * and that tells us to remove test.fail() and close the bug report.
 */

const PRODUCT = "Sauce Labs Bike Light";

test("BUG-001: last name typed at checkout is kept in the Last Name field", async ({
  page,
}) => {
  // Bug report: docs/bug-reports/BUG-001-checkout-last-name-overwrites-first-name.md
  test.fail(
    true,
    "BUG-001: Last Name input overwrites First Name for problem_user",
  );

  const loginPage = new LoginPage(page);
  const inventoryPage = new InventoryPage(page);
  const cartPage = new CartPage(page);
  const checkoutInfoPage = new CheckoutInfoPage(page);

  await loginPage.goto();
  await loginPage.login("problem_user", "secret_sauce");
  await inventoryPage.addToCart(PRODUCT);
  await inventoryPage.goToCart();
  await cartPage.checkout();
  await expect(page).toHaveURL("/checkout-step-one.html");

  // pressSequentially types key by key, like the user in the bug report.
  // fill() sets the whole value at once and may not trigger the same behavior.
  await checkoutInfoPage.firstNameInput.pressSequentially("John");
  await checkoutInfoPage.lastNameInput.pressSequentially("Doe");

  await expect(checkoutInfoPage.firstNameInput).toHaveValue("John");
  await expect(checkoutInfoPage.lastNameInput).toHaveValue("Doe");
});
