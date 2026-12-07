import { test, expect } from '@playwright/test';

test.describe('Authentication and session', () => {
  test('Log in with the standard demo account', async ({ page }) => {
    // 1. Start in a fresh browser context and navigate to https://www.saucedemo.com/.
    await page.goto('https://www.saucedemo.com/');
    const username = page.locator('[data-test="username"]');
    const password = page.locator('[data-test="password"]');
    const loginButton = page.locator('[data-test="login-button"]');
    await expect(username).toBeVisible();
    await expect(password).toBeVisible();
    await expect(loginButton).toBeVisible();

    // 2. Enter standard_user as the username and secret_sauce as the password, then submit Login.
    await username.fill('standard_user');
    await password.fill('secret_sauce');
    await loginButton.click();
    await expect(page).toHaveURL('https://www.saucedemo.com/inventory.html');
    await expect(page.locator('[data-test="title"]')).toHaveText('Products');
    await expect(page.locator('[data-test="item-0-title-link"]')).toBeVisible();
    await expect(page.locator('[data-test="item-1-title-link"]')).toBeVisible();
    await expect(page.locator('[data-test="item-2-title-link"]')).toBeVisible();
    await expect(page.locator('[data-test="item-3-title-link"]')).toBeVisible();
    await expect(page.locator('[data-test="item-4-title-link"]')).toBeVisible();
    await expect(page.locator('[data-test="item-5-title-link"]')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Cart, empty' })).toBeVisible();
  });
});
