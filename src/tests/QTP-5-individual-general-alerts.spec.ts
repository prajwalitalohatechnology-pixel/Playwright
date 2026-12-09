import { test, expect, Page } from '@playwright/test';
import { LoginPage } from '../pages/loginPage';
import { loginData } from '../utils/loginData';
import { IndividualGeneralPage } from '../pages/IndividualGeneralPage';

async function openNowIndividualGeneral(page: Page): Promise<IndividualGeneralPage> {
  const loginPage = new LoginPage(page);
  await loginPage.navigate();
  await loginPage.login(loginData.username, loginData.password);

  const generalPage = new IndividualGeneralPage(page);
  await generalPage.open(578);
  await expect(page).toHaveURL(/\/individuals\/578\/general$/);

  if (await generalPage.isUnderConstruction()) {
    test.skip(true, 'QTP-5 is blocked: the NOW Individual General page is still showing the coming-soon placeholder.');
  }

  return generalPage;
}

test.describe('QTP-5 - NOW Individual General alerts', () => {
  test('TC_001 - Primary Address change generates its alert', async ({ page }) => {
    const generalPage = await openNowIndividualGeneral(page);

    await generalPage.changePrimaryAddress(`QTP-5 Address ${Date.now()}`);
    await generalPage.save();

    await expect(generalPage.primaryAddressAlert).toBeVisible({ timeout: 15_000 });
  });

  test('TC_002 - General Information change generates its alert', async ({ page }) => {
    const generalPage = await openNowIndividualGeneral(page);

    await generalPage.changeDateOfBirth('01/02/1980');
    await generalPage.save();

    await expect(generalPage.generalInformationAlert).toBeVisible({ timeout: 15_000 });
  });

  test('TC_003 - Next LOC Due Date change generates its alert', async ({ page }) => {
    const generalPage = await openNowIndividualGeneral(page);

    await generalPage.changeNextLocDueDate('12/31/2026');
    await generalPage.save();

    await expect(generalPage.nextLocDueDateAlert).toBeVisible({ timeout: 15_000 });
  });

  test('TC_004 - Multiple qualifying changes generate all applicable alerts', async ({ page }) => {
    const generalPage = await openNowIndividualGeneral(page);

    await generalPage.changePrimaryAddress(`QTP-5 Address ${Date.now()}`);
    await generalPage.changeDateOfBirth('01/02/1980');
    await generalPage.changeNextLocDueDate('12/31/2026');
    await generalPage.save();

    await expect(generalPage.primaryAddressAlert).toBeVisible({ timeout: 15_000 });
    await expect(generalPage.generalInformationAlert).toBeVisible({ timeout: 15_000 });
    await expect(generalPage.nextLocDueDateAlert).toBeVisible({ timeout: 15_000 });
  });

  test('TC_005 - No alerts are generated when Activate My Alerts is No', async ({ page }) => {
    test.skip(true, 'Requires Evergreen Support alert configuration to be changed to Activate My Alerts = No in Classic before execution.');

    const generalPage = await openNowIndividualGeneral(page);
    await generalPage.changePrimaryAddress(`QTP-5 Address ${Date.now()}`);
    await generalPage.changeDateOfBirth('01/02/1981');
    await generalPage.changeNextLocDueDate('12/30/2026');
    await generalPage.save();

    await expect(generalPage.primaryAddressAlert).toHaveCount(0);
    await expect(generalPage.generalInformationAlert).toHaveCount(0);
    await expect(generalPage.nextLocDueDateAlert).toHaveCount(0);
  });

  test('TC_006 - Saving without qualifying changes generates no alerts', async ({ page }) => {
    const generalPage = await openNowIndividualGeneral(page);

    await generalPage.save();

    await expect(generalPage.primaryAddressAlert).toHaveCount(0);
    await expect(generalPage.generalInformationAlert).toHaveCount(0);
    await expect(generalPage.nextLocDueDateAlert).toHaveCount(0);
  });

  test('TC_007 - NOW and Classic produce consistent alert behavior', async ({ page }) => {
    test.skip(true, 'Requires paired Classic and NOW execution: Classic alert setup and corresponding field changes are not exposed through the NOW POM.');

    const generalPage = await openNowIndividualGeneral(page);
    await generalPage.changePrimaryAddress(`QTP-5 Address ${Date.now()}`);
    await generalPage.save();
    await expect(generalPage.primaryAddressAlert).toBeVisible({ timeout: 15_000 });

    await generalPage.changeDateOfBirth('01/02/1982');
    await generalPage.save();
    await expect(generalPage.generalInformationAlert).toBeVisible({ timeout: 15_000 });

    await generalPage.changeNextLocDueDate('12/29/2026');
    await generalPage.save();
    await expect(generalPage.nextLocDueDateAlert).toBeVisible({ timeout: 15_000 });
  });
});
