import { test, expect } from '@playwright/test';

test.describe('Authentication and session', () => {
  test('Log out and verify protected-page access is removed', async ({ page }) => {
    // 1. Sign in as standard_user, open the navigation menu, and choose Logout.
    await page.goto('https://www.saucedemo.com/');
    await page.locator('[data-test="username"]').fill('standard_user');
    await page.locator('[data-test="password"]').fill('secret_sauce');
    await page.locator('[data-test="login-button"]').click();
    await expect(page.locator('[data-test="title"]')).toHaveText('Products');
    await page.getByRole('button', { name: 'Open Menu' }).click();
    await page.locator('[data-test="logout-sidebar-link"]').click();
    await expect(page).toHaveURL('https://www.saucedemo.com/');
    await expect(page.locator('[data-test="login-button"]')).toBeVisible();
    await expect(page.locator('[data-test="title"]')).toHaveCount(0);
    await expect(page.locator('[data-test="shopping-cart-link"]')).toHaveCount(0);

    // 2. Navigate directly to /inventory.html without signing in.
    await page.goto('https://www.saucedemo.com/inventory.html');
    await expect(page).toHaveURL('https://www.saucedemo.com/');
    await expect(page.locator('[data-test="error"]')).toHaveText(
      "Epic sadface: You can only access '/inventory.html' when you are logged in.",
    );
    await expect(page.locator('[data-test="title"]')).toHaveCount(0);
  });
});
