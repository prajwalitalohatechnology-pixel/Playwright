import { test, expect } from '@playwright/test';
import { LoginPage } from '../../src/pages/LoginPage.js';
import { loginTestData } from '../../src/fixtures/testData.js';

test.describe('Login Navigation', () => {
  test('TC_003 - Verify successful login navigation with valid credentials', async ({ page }) => {
    const loginPage = new LoginPage(page);

    // Step 1: Navigate to the login page
    await loginPage.open();

    // Steps 2 & 3: Enter valid registered credentials and submit the login form
    await loginPage.login(
      loginTestData.validUser.username,
      loginTestData.validUser.password
    );

    // Verify redirection away from login page and inventory dashboard displays
    await expect(loginPage.inventoryHeading()).toBeVisible();
  });
});