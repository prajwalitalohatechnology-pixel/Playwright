# Sauce Demo Web Application Test Plan

## Application Overview

Functional test plan for https://www.saucedemo.com/ covering sign-in, product browsing and sorting, cart management, checkout validation and completion, and session navigation. Explore with a fresh browser context for each scenario; use the documented demo credentials (standard_user / secret_sauce) unless a scenario explicitly tests another account. The application exposes six products and provides checkout customer-information fields, an order overview, and an order-complete confirmation.

## Test Scenarios

### 1. Authentication and session

**Seed:** `tests/login.spec.ts`

#### 1.1. Log in with the standard demo account

**File:** `tests/saucedemo/authentication.spec.ts`

**Steps:**
  1. Start in a fresh browser context and navigate to https://www.saucedemo.com/.
    - expect: The Swag Labs login form is shown with Username, Password, and Login controls.
  2. Enter standard_user as the username and secret_sauce as the password, then submit Login.
    - expect: The app navigates to the Products inventory page.
    - expect: The page shows six products and an empty cart.

#### 1.2. Reject empty and invalid login credentials

**File:** `tests/saucedemo/authentication.spec.ts`

**Steps:**
  1. Start in a fresh browser context and navigate to the login page.
    - expect: The login form is visible.
  2. Submit the form with both fields empty.
    - expect: The user remains on the login page and sees a required-username error.
  3. Enter an unknown username and an incorrect password, then submit.
    - expect: The user remains on the login page and sees an authentication error.
    - expect: No inventory or cart content is exposed.

#### 1.3. Report a locked-out demo account

**File:** `tests/saucedemo/authentication.spec.ts`

**Steps:**
  1. Start in a fresh browser context, enter locked_out_user and secret_sauce, and submit Login.
    - expect: The user remains on the login page and sees a locked-out error.
    - expect: The inventory page does not open.

#### 1.4. Verify all supported demo accounts can be submitted

**File:** `tests/saucedemo/authentication.spec.ts`

**Steps:**
  1. In separate fresh browser contexts, sign in with problem_user, performance_glitch_user, error_user, and visual_user, each using secret_sauce.
    - expect: Each account produces a visible, usable authenticated session rather than an authentication error.
    - expect: Record account-specific rendering, interaction, or responsiveness differences as defects; the standard account remains the baseline.

#### 1.5. Log out and verify protected-page access is removed

**File:** `tests/saucedemo/authentication.spec.ts`

**Steps:**
  1. Sign in as standard_user, open the navigation menu, and choose Logout.
    - expect: The login page is displayed and the authenticated inventory is no longer visible.
  2. Navigate directly to /inventory.html without signing in.
    - expect: The user is redirected to the login page or otherwise prevented from viewing the inventory.

### 2. Product browsing and cart

**Seed:** `tests/login.spec.ts`

#### 2.1. Browse products and sort by every available option

**File:** `tests/saucedemo/shopping.spec.ts`

**Steps:**
  1. Sign in as standard_user in a fresh browser context and inspect the inventory.
    - expect: Six products display a name, description, price, and add-to-cart action.
  2. Select Name (A to Z), Name (Z to A), Price (low to high), and Price (high to low) in turn.
    - expect: The selected sort option is reflected in the control.
    - expect: Product order matches the selected ascending or descending name/price order, including correct handling of equal prices.

#### 2.2. Open product details and add an item to the cart

**File:** `tests/saucedemo/shopping.spec.ts`

**Steps:**
  1. Sign in as standard_user and open the Sauce Labs Backpack details from the inventory.
    - expect: The details page shows the backpack name, image, description, price, and Back to products control.
  2. Add the backpack to the cart.
    - expect: The action changes to Remove and the cart badge displays one item.
  3. Open the cart.
    - expect: The cart lists one Sauce Labs Backpack with quantity 1 and the expected $29.99 price.

#### 2.3. Remove a product and verify the cart becomes empty

**File:** `tests/saucedemo/shopping.spec.ts`

**Steps:**
  1. Sign in as standard_user, add one product, and open the cart.
    - expect: The cart shows the selected product and a Remove action.
  2. Remove the product.
    - expect: The product disappears from the cart and the cart badge is empty or absent.
  3. Attempt to proceed to checkout from the empty cart if the control is available.
    - expect: An empty cart cannot proceed into checkout.

#### 2.4. Continue shopping from the cart

**File:** `tests/saucedemo/shopping.spec.ts`

**Steps:**
  1. Sign in as standard_user, add a product, open the cart, and select Continue Shopping.
    - expect: The inventory page opens and the existing cart item remains present.
  2. Return to the cart.
    - expect: The previously selected product and correct cart count are retained.

### 3. Checkout

**Seed:** `tests/login.spec.ts`

#### 3.1. Validate required checkout information

**File:** `tests/saucedemo/checkout.spec.ts`

**Steps:**
  1. Sign in as standard_user, add a product, open the cart, and select Checkout.
    - expect: The Checkout: Your Information form displays First Name, Last Name, Zip/Postal Code, Cancel, and Continue.
  2. Submit with all fields blank.
    - expect: The form remains open and identifies First Name as required.
  3. Enter a first name only and submit.
    - expect: The form remains open and identifies Last Name as required.
  4. Enter first and last names only and submit.
    - expect: The form remains open and identifies Zip/Postal Code as required.

#### 3.2. Complete a purchase and verify order totals

**File:** `tests/saucedemo/checkout.spec.ts`

**Steps:**
  1. In a fresh browser context, sign in as standard_user, add the $29.99 Sauce Labs Backpack, and proceed to Checkout.
    - expect: The checkout information form is displayed.
  2. Enter Taylor, Tester, and 10001 in the First Name, Last Name, and Zip/Postal Code fields, then select Continue.
    - expect: The Checkout: Overview page lists the backpack and quantity 1.
    - expect: Payment and shipping information are displayed.
    - expect: Item total is $29.99, tax is $2.40, and total is $32.39.
  3. Select Finish.
    - expect: The Checkout: Complete! page displays the order confirmation and dispatch message.
    - expect: The cart is empty and a Back Home action is available.
  4. Select Back Home.
    - expect: The inventory page is displayed and the cart remains empty.

#### 3.3. Cancel checkout without placing an order

**File:** `tests/saucedemo/checkout.spec.ts`

**Steps:**
  1. Sign in as standard_user, add a product, open the cart, select Checkout, and enter valid customer information.
    - expect: Checkout information is accepted and the next checkout step is reachable.
  2. Select Cancel from the checkout flow.
    - expect: The app returns to the inventory or cart according to the current checkout step.
    - expect: No order-complete confirmation is displayed and no order is submitted.

### 4. Navigation and accessibility

**Seed:** `tests/login.spec.ts`

#### 4.1. Navigate between inventory, product details, and cart

**File:** `tests/saucedemo/navigation.spec.ts`

**Steps:**
  1. Sign in as standard_user in a fresh browser context.
    - expect: The inventory page exposes an Open Menu button, a product sort control, product detail links, and a cart button.
  2. Open any product details page and select Back to products.
    - expect: The inventory page returns and its products remain available.
  3. Open the cart with no products added.
    - expect: The cart page displays the empty-cart state and a Continue Shopping action.

#### 4.2. Verify keyboard access to login and checkout controls

**File:** `tests/saucedemo/navigation.spec.ts`

**Steps:**
  1. On the login page, use Tab and Shift+Tab to move between username, password, and Login controls, then submit with the keyboard.
    - expect: Focus moves in a logical order and controls can be activated without a pointer.
  2. During checkout, use the keyboard to focus and operate the customer fields and Continue control.
    - expect: Visible focus is maintained and form controls can be operated with the keyboard.
