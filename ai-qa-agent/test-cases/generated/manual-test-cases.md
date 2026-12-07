# Manual Test Cases - QTP-2

## Requirement Summary

Verification of login behavior when attempting authentication with an unregistered email/username, confirming proper error display and that the user remains on the root login URL rather than an outdated /login route.

## Open Questions

- SauceDemo standard login accepts usernames rather than email addresses; should the field accept generic email formats or standard SauceDemo username formats?
- What is the exact text specification for the login failure message: 'Invalid email or password.' or SauceDemo's default 'Epic sadface: Username and password do not match any user in this service'?
- Is the root URL ('/') officially designated as the permanent login page URL across all environments, or will a dedicated '/login' route be introduced in future releases?

## Test Cases

### TC_001 - Verify login failure and error message display with an unregistered email

- Category: Negative
- Priority: High

**Preconditions**

- User is not authenticated.
- The email address does not exist in the system database.

**Test Data**

- Email: unregistered_user_test@example.com
- Password: Password123!

**Test Steps**

1. Navigate to the application login page URL (https://www.saucedemo.com/).
   Expected: Login page is loaded successfully showing username/email and password fields.

2. Enter an unregistered email into the Email/Username input field.
   Expected: Unregistered email text is entered into the field.

3. Enter a valid format password into the Password input field.
   Expected: Password is masked and entered into the field.

4. Click the Login button.
   Expected: User is not logged in, error message is displayed indicating invalid credentials, and the browser URL remains at root ('/').

**Final Expected Result**

Login fails, an error message is visible to the user, and the URL does not redirect to '/login' or authenticated dashboard.

---

### TC_002 - Verify current URL route remains on root login page after failed authentication

- Category: Regression
- Priority: High

**Preconditions**

- User is on the login page (https://www.saucedemo.com/).

**Test Data**

- Email/Username: non_existent_account@test.com
- Password: AnyPassword999

**Test Steps**

1. Observe the current browser URL.
   Expected: URL is 'https://www.saucedemo.com/'.

2. Enter invalid credentials into Email/Username and Password fields.
   Expected: Credentials are populated.

3. Click the Login button.
   Expected: Login attempt fails.

4. Inspect the browser address bar for route redirection.
   Expected: URL strictly remains 'https://www.saucedemo.com/' and does not append '/login'.

**Final Expected Result**

The application stays at the root URL ('/') and does not route to an outdated or non-existent '/login' path.

---

### TC_003 - Verify successful login navigation with valid credentials

- Category: Positive
- Priority: High

**Preconditions**

- A registered user account exists and is in active status.
- User is on the login page.

**Test Data**

- Username: standard_user
- Password: secret_sauce

**Test Steps**

1. Navigate to the login page (https://www.saucedemo.com/).
   Expected: Login form is displayed.

2. Enter valid registered credentials in the username/email and password fields.
   Expected: Credentials are typed successfully.

3. Click the Login button.
   Expected: User is authenticated and redirected away from the login page to the inventory/dashboard page.

**Final Expected Result**

User successfully logs in and is navigated to the authenticated application landing page.

---

### TC_004 - Verify UI presentation and dismissal of the login error banner

- Category: UI
- Priority: Medium

**Preconditions**

- User is on the login page.

**Test Data**

- Email: unknown_account@domain.org
- Password: TempPassword!1

**Test Steps**

1. Enter an unregistered email and password, then click Login.
   Expected: Error container appears with an error icon, error text, and a close/dismiss button.

2. Verify styling of error message (red highlight on inputs, readable font, proper alignment).
   Expected: Error message and input highlight styles render consistently according to UI standards.

3. Click the error message close button (if present) or re-focus the input field.
   Expected: Error container can be dismissed or user can edit inputs freely.

**Final Expected Result**

The error notification is clearly visible, styled as an error alert, and does not break page layout.

---

### TC_005 - Verify boundary limits for username/email input with maximum character length

- Category: Boundary
- Priority: Medium

**Preconditions**

- User is on the login page.

**Test Data**

- Email: a255char_unregistered_string_repeated_until_max_length@example.com
- Password: NormalPassword1!

**Test Steps**

1. Enter an unregistered email string of 255 characters into the username/email field.
   Expected: Input field accepts or appropriately restricts characters without browser freezing.

2. Enter a valid password and click Login.
   Expected: System attempts validation and displays invalid credentials error; user remains on the root login URL.

**Final Expected Result**

Long unregistered strings are handled gracefully without application crash and result in an error message at root URL.

---

### TC_006 - Verify functional error behavior when email and password fields are submitted empty

- Category: Functional
- Priority: Medium

**Preconditions**

- User is on the login page.

**Test Data**

- Email: <empty>
- Password: <empty>

**Test Steps**

1. Leave both Email/Username and Password fields empty.
   Expected: Fields remain blank.

2. Click the Login button.
   Expected: Validation error is displayed indicating required fields, and the user remains on 'https://www.saucedemo.com/'.

**Final Expected Result**

System displays required field error messages and maintains the root URL route.

---
