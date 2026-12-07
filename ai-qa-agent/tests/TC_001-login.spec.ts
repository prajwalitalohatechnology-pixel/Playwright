import { test, expect } from '@playwright/test';
import { LoginPage } from '../src/pages/LoginPage.js';
import { loginTestData } from '../src/fixtures/testData.js';

test.describe('Login Functionality', () => {
  test('TC_001 - Verify successful login with valid user credentials', async ({ page }) => {
    const loginPage = new LoginPage(page);

    // Precondition: Navigate to the login page
    await loginPage.open();

    // Step 1: Enter the valid username
    await loginPage.usernameField().fill(loginTestData.validUser.username);
    await expect(loginPage.usernameField()).toHaveValue(loginTestData.validUser.username);

    // Step 2: Enter correct password into the Password field
    await loginPage.passwordField().fill(loginTestData.validUser.password);
    await expect(loginPage.passwordField()).toHaveValue(loginTestData.validUser.password);
    await expect(loginPage.passwordField()).toHaveAttribute('type', 'password');

    // Step 3: Click Login
    await loginPage.submitButton().click();

    // Expected Result: User is authenticated and the inventory page is displayed
    await expect(loginPage.inventoryHeading()).toBeVisible();
  });
});
