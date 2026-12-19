import { test, expect } from "@playwright/test";
import { LoginPage } from "../../pages/LoginPage";
import { InventoryPage } from "../../pages/InventoryPage";

test("flaky demo: inventory title is visible after login", async ({ page }) => {
  // Simulates a slow app: about half of the logins show the title 1.5 s late
  await page.addInitScript(() => {
    document.addEventListener(
      "click",
      (event) => {
        const target = event.target as HTMLElement;
        const isLogin = target.closest('[data-test="login-button"]');
        if (!isLogin || Math.random() < 0.5) return;

        const style = document.createElement("style");
        style.textContent = '[data-test="title"] { visibility: hidden; }';
        document.head.appendChild(style);
        setTimeout(() => style.remove(), 1500);
      },
      true,
    );
  });

  const loginPage = new LoginPage(page);
  const inventoryPage = new InventoryPage(page);

  await loginPage.goto();
  await loginPage.login("standard_user", "secret_sauce");
  await expect(page).toHaveURL("/inventory.html");

  expect(await inventoryPage.title.isVisible()).toBe(true);
});
