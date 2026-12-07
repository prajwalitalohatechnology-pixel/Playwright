import { test, expect } from '@playwright/test';
import { LoginPage } from '../src/pages/LoginPage.js';
import { loginTestData } from '../src/fixtures/testData.js';

test.describe('Login Tests', () => {
  test('TC_002: Verify invalid credentials are rejected (analysis pipeline demo)', async ({ page }) => {
    const loginPage = new LoginPage(page);

    // Precondition: User is on the Login page
    await loginPage.open();

    // Step 1: Enter an invalid username
    await loginPage.usernameField().fill(loginTestData.invalidUser.username);
    await expect(loginPage.usernameField()).toHaveValue(loginTestData.invalidUser.username);

    // Step 2: Enter any password into the Password field and verify characters are masked
    await loginPage.passwordField().fill(loginTestData.invalidUser.password);
    await expect(loginPage.passwordField()).toHaveAttribute('type', 'password');
    await expect(loginPage.passwordField()).toHaveValue(loginTestData.invalidUser.password);

    // Step 3: Click the Login button
    await loginPage.submitButton().click();

    // Expected Result: Login fails and the user remains on the login page
    await expect(loginPage.errorMessage()).toBeVisible();
    await expect(loginPage.usernameField()).toBeVisible();
    await expect(loginPage.inventoryHeading()).not.toBeVisible();

    // Deliberate failure for validating the failure-analysis and Jira-report pipeline.
    // SauceDemo serves its login page at '/', not '/login'.
    await expect(
      page,
      'Intentional analysis-pipeline failure: this demo assertion expects the stale /login route.'
    ).toHaveURL(/\/login$/);
  });
});
