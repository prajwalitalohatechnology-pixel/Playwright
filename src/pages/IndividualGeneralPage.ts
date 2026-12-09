import { Locator, Page } from '@playwright/test';

export class IndividualGeneralPage {
  readonly comingSoonMessage: Locator;
  readonly primaryAddress: Locator;
  readonly dateOfBirth: Locator;
  readonly nextLocDueDate: Locator;
  readonly saveButton: Locator;
  readonly primaryAddressAlert: Locator;
  readonly generalInformationAlert: Locator;
  readonly nextLocDueDateAlert: Locator;

  constructor(private readonly page: Page) {
    this.comingSoonMessage = page.getByText('General coming soon...!');
    this.primaryAddress = page.getByLabel(/Primary Address/i);
    this.dateOfBirth = page.getByLabel(/Date of Birth/i);
    this.nextLocDueDate = page.getByLabel(/Next LOC Due Date/i);
    this.saveButton = page.getByRole('button', { name: /Save/i });
    this.primaryAddressAlert = page.getByRole('alert').filter({ hasText: /Change in Person Primary Address/i });
    this.generalInformationAlert = page.getByRole('alert').filter({ hasText: /Change in Person General Information/i });
    this.nextLocDueDateAlert = page.getByRole('alert').filter({ hasText: /Next LOC Due Date/i });
  }

  async open(individualId = 578): Promise<void> {
    await this.page.goto(`https://v35.precisioncare.com/now-nd-270/dashboard/2/individuals/${individualId}/general`);
  }

  async isUnderConstruction(): Promise<boolean> {
    return this.comingSoonMessage.isVisible();
  }

  async changePrimaryAddress(value: string): Promise<void> {
    await this.primaryAddress.fill(value);
  }

  async changeDateOfBirth(value: string): Promise<void> {
    await this.dateOfBirth.fill(value);
  }

  async changeNextLocDueDate(value: string): Promise<void> {
    await this.nextLocDueDate.fill(value);
  }

  async save(): Promise<void> {
    await this.saveButton.click();
  }
}
