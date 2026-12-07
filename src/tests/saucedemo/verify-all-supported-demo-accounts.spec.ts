import { test, expect } from '@playwright/test';

test.describe('Authentication and session', () => {
  test('Verify all supported demo accounts can be submitted', async ({ browser }) => {
    // 1. In separate fresh browser contexts, sign in with problem_user, performance_glitch_user, error_user, and visual_user, each using secret_sauce.
    const accounts = ['problem_user', 'performance_glitch_user', 'error_user', 'visual_user'];

    for (const username of accounts) {
      const context = await browser.newContext();
      try {
        const accountPage = await context.newPage();
        await accountPage.goto('https://www.saucedemo.com/');
        await accountPage.locator('[data-test="username"]').fill(username);
        await accountPage.locator('[data-test="password"]').fill('secret_sauce');
        await accountPage.locator('[data-test="login-button"]').click();

        await expect(accountPage).toHaveURL('https://www.saucedemo.com/inventory.html');
        await expect(accountPage.locator('[data-test="title"]')).toHaveText('Products');
        await expect(accountPage.locator('[data-test="error"]')).toHaveCount(0);
        await expect(accountPage.locator('[data-test="item-0-title-link"]')).toBeVisible();
        await expect(accountPage.locator('[data-test="item-1-title-link"]')).toBeVisible();
        await expect(accountPage.locator('[data-test="item-2-title-link"]')).toBeVisible();
        await expect(accountPage.locator('[data-test="item-3-title-link"]')).toBeVisible();
        await expect(accountPage.locator('[data-test="item-4-title-link"]')).toBeVisible();
        await expect(accountPage.locator('[data-test="item-5-title-link"]')).toBeVisible();
        await expect(accountPage.getByRole('button', { name: 'Cart, empty' })).toBeVisible();
      } finally {
        await context.close();
      }
    }
  });
});
