import { test, expect } from '@playwright/test';

test.describe('Authentication and session', () => {
  test('Reject empty and invalid login credentials', async ({ page }) => {
    // 1. Start in a fresh browser context and navigate to the login page.
    await page.goto('https://www.saucedemo.com/');
    const username = page.locator('[data-test="username"]');
    const password = page.locator('[data-test="password"]');
    const loginButton = page.locator('[data-test="login-button"]');
    const error = page.locator('[data-test="error"]');
    await expect(username).toBeVisible();
    await expect(password).toBeVisible();
    await expect(loginButton).toBeVisible();

    // 2. Submit the form with both fields empty.
    await loginButton.click();
    await expect(page).toHaveURL('https://www.saucedemo.com/');
    await expect(error).toHaveText('Epic sadface: Username is required');

    // 3. Enter an unknown username and an incorrect password, then submit.
    await username.fill('unknown_user');
    await password.fill('incorrect_password');
    await loginButton.click();
    await expect(page).toHaveURL('https://www.saucedemo.com/');
    await expect(error).toHaveText('Epic sadface: Username and password do not match any user in this service');
    await expect(page.locator('[data-test="title"]')).toHaveCount(0);
    await expect(page.locator('[data-test="shopping-cart-link"]')).toHaveCount(0);
  });
});
