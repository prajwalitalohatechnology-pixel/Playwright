import { test, expect } from '@playwright/test';

test.describe('Authentication and session', () => {
  test('Report a locked-out demo account', async ({ page }) => {
    // 1. Start in a fresh browser context, enter locked_out_user and secret_sauce, and submit Login.
    await page.goto('https://www.saucedemo.com/');
    const username = page.locator('[data-test="username"]');
    const password = page.locator('[data-test="password"]');
    const loginButton = page.locator('[data-test="login-button"]');
    await username.fill('locked_out_user');
    await password.fill('secret_sauce');
    await loginButton.click();
    await expect(page).toHaveURL('https://www.saucedemo.com/');
    await expect(page.locator('[data-test="error"]')).toHaveText('Epic sadface: Sorry, this user has been locked out.');
    await expect(page.locator('[data-test="title"]')).toHaveCount(0);
  });
});
