import { type Page, type Locator } from '@playwright/test';

export class LoginPage {
  constructor(private readonly page: Page) {}

  async open(): Promise<void> {
    await this.page.goto('/');
  }

  usernameField(): Locator {
    return this.page.getByPlaceholder('Username');
  }

  passwordField(): Locator {
    return this.page.getByPlaceholder('Password');
  }

  submitButton(): Locator {
    return this.page.getByRole('button', { name: 'Login' });
  }

  inventoryHeading(): Locator {
    return this.page.getByText('Products', { exact: true });
  }

  errorMessage(): Locator {
    return this.page.getByText(
      'Username and password do not match any user in this service'
    );
  }

  async login(username: string, password: string): Promise<void> {
    await this.usernameField().fill(username);
    await this.passwordField().fill(password);
    await this.submitButton().click();
  }
}
