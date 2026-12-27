// spec: specs/checkout.md
// seed: tests/seed.spec.ts

import { test, expect } from "@playwright/test";
import { LoginPage } from "../../../pages/LoginPage";
import { InventoryPage } from "../../../pages/InventoryPage";
import { CartPage } from "../../../pages/CartPage";
import { CheckoutInfoPage } from "../../../pages/CheckoutInfoPage";

const PRODUCT = "Sauce Labs Backpack";

test.describe("Checkout", () => {
  test("Missing first name blocks checkout", async ({ page }) => {
    const loginPage = new LoginPage(page);
    const inventoryPage = new InventoryPage(page);
    const cartPage = new CartPage(page);
    const checkoutInfoPage = new CheckoutInfoPage(page);

    await test.step("Login as standard_user", async () => {
      await loginPage.goto();
      await loginPage.login("standard_user", "secret_sauce");
      await expect(page).toHaveURL("/inventory.html");
    });

    // 1. On /inventory.html, click 'Add to cart' on 'Sauce Labs Backpack'.
    await test.step("Add product to cart", async () => {
      await inventoryPage.addToCart(PRODUCT);
      await expect(inventoryPage.cartBadge).toHaveText("1");
    });

    // 2. Click the cart button, then click 'Checkout'.
    await test.step("Open cart and start checkout", async () => {
      await inventoryPage.goToCart();
      await cartPage.checkout();
      await expect(page).toHaveURL("/checkout-step-one.html");
    });

    // 3. Leave First Name empty, set Last Name to 'Doe' and Zip/Postal Code to '12345', and click 'Continue'.
    await test.step("Continue without first name", async () => {
      await checkoutInfoPage.lastNameInput.fill("Doe");
      await checkoutInfoPage.postalCodeInput.fill("12345");
      await checkoutInfoPage.continue();

      // Check the error first: the URL already matches before the click.
      await expect(checkoutInfoPage.errorMessage).toHaveText(
        "Error: First Name is required",
      );
      await expect(page).toHaveURL("/checkout-step-one.html");
    });
  });
});
