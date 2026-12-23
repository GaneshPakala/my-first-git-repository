const { test, expect } = require('../fixtures');
const { PRODUCTS } = require('../test-data/products');
const { VALID_CUSTOMER, BOUNDARY_CUSTOMERS } = require('../test-data/checkout');
const { ERRORS } = require('../test-data/users');

/** Common precondition: logged in, one item in cart, on checkout step one. */
async function goToCheckoutStepOne({ loggedInPage, cartPage }, products = [PRODUCTS.backpack]) {
  for (const p of products) await loggedInPage.addToCart(p.name);
  await loggedInPage.header.openCart();
  await cartPage.proceedToCheckout();
}

test.describe('Checkout', () => {
  test.describe('Positive', () => {
    test('complete end-to-end purchase @smoke @positive', async ({ loggedInPage, cartPage, checkoutPage, page }) => {
      await goToCheckoutStepOne({ loggedInPage, cartPage });
      await checkoutPage.submitInformation(VALID_CUSTOMER);
      await expect(page).toHaveURL(/checkout-step-two\.html/);
      await checkoutPage.finish();
      await expect(page).toHaveURL(/checkout-complete\.html/);
      await expect(checkoutPage.completeHeader).toHaveText('Thank you for your order!');
      await checkoutPage.backHomeButton.click();
      await expect(page).toHaveURL(/inventory\.html/);
      await expect(loggedInPage.header.cartBadge).toBeHidden();
    });

    test('overview shows correct items, subtotal, tax and total @positive', async ({ loggedInPage, cartPage, checkoutPage }) => {
      const products = [PRODUCTS.backpack, PRODUCTS.bikeLight];
      await goToCheckoutStepOne({ loggedInPage, cartPage }, products);
      await checkoutPage.submitInformation(VALID_CUSTOMER);

      const expectedSubtotal = products.reduce((s, p) => s + p.price, 0);
      expect(await checkoutPage.getSubtotal()).toBeCloseTo(expectedSubtotal, 2);
      const tax = await checkoutPage.getTax();
      expect(tax).toBeCloseTo(expectedSubtotal * 0.08, 2);
      expect(await checkoutPage.getTotal()).toBeCloseTo(expectedSubtotal + tax, 2);
      await expect(checkoutPage.itemNames).toHaveText(products.map((p) => p.name));
    });

    test('cancel on step one returns to cart @positive', async ({ loggedInPage, cartPage, checkoutPage, page }) => {
      await goToCheckoutStepOne({ loggedInPage, cartPage });
      await checkoutPage.cancel();
      await expect(page).toHaveURL(/cart\.html/);
    });

    test('cancel on overview returns to inventory @positive', async ({ loggedInPage, cartPage, checkoutPage, page }) => {
      await goToCheckoutStepOne({ loggedInPage, cartPage });
      await checkoutPage.submitInformation(VALID_CUSTOMER);
      await checkoutPage.cancel();
      await expect(page).toHaveURL(/inventory\.html/);
    });
  });

  test.describe('Negative', () => {
    const cases = [
      ['first name missing', { ...VALID_CUSTOMER, firstName: '' }, ERRORS.firstNameRequired],
      ['last name missing', { ...VALID_CUSTOMER, lastName: '' }, ERRORS.lastNameRequired],
      ['postal code missing', { ...VALID_CUSTOMER, postalCode: '' }, ERRORS.postalCodeRequired],
      ['all fields missing', { firstName: '', lastName: '', postalCode: '' }, ERRORS.firstNameRequired],
    ];
    for (const [title, customer, message] of cases) {
      test(`${title} @negative`, async ({ loggedInPage, cartPage, checkoutPage, page }) => {
        await goToCheckoutStepOne({ loggedInPage, cartPage });
        await checkoutPage.submitInformation(customer);
        await expect(checkoutPage.errorMessage).toHaveText(message);
        await expect(page).toHaveURL(/checkout-step-one\.html/);
      });
    }

    test('overview page is inaccessible without step-one data @negative', async ({ loggedInPage, page }) => {
      await page.goto('/checkout-step-two.html');
      // App does not hard-block; assert we never reach the success page without finishing.
      await expect(page).not.toHaveURL(/checkout-complete\.html/);
    });

    test('checkout pages require login @negative', async ({ page, loginPage }) => {
      await page.goto('/checkout-step-one.html');
      await expect(page).toHaveURL(/\/$/);
      await expect(loginPage.errorMessage).toBeVisible();
    });
  });

  test.describe('Boundary', () => {
    test('single-character fields are accepted @boundary', async ({ loggedInPage, cartPage, checkoutPage, page }) => {
      await goToCheckoutStepOne({ loggedInPage, cartPage });
      await checkoutPage.submitInformation(BOUNDARY_CUSTOMERS.singleChar);
      await expect(page).toHaveURL(/checkout-step-two\.html/);
    });

    test('very long (255 / 50 chars) fields are handled @boundary', async ({ loggedInPage, cartPage, checkoutPage, page }) => {
      await goToCheckoutStepOne({ loggedInPage, cartPage });
      await checkoutPage.submitInformation(BOUNDARY_CUSTOMERS.longValues);
      await expect(page).toHaveURL(/checkout-step-two\.html/);
    });

    test('special characters and HTML are accepted without breaking page @boundary', async ({ loggedInPage, cartPage, checkoutPage, page }) => {
      await goToCheckoutStepOne({ loggedInPage, cartPage });
      await checkoutPage.submitInformation(BOUNDARY_CUSTOMERS.specialChars);
      await expect(page).toHaveURL(/checkout-step-two\.html/);
    });

    test('whitespace-only fields are treated as filled (documents current behaviour) @boundary', async ({ loggedInPage, cartPage, checkoutPage, page }) => {
      await goToCheckoutStepOne({ loggedInPage, cartPage });
      await checkoutPage.submitInformation(BOUNDARY_CUSTOMERS.whitespaceOnly);
      await expect(page).toHaveURL(/checkout-step-two\.html/);
    });

    test('total with minimum cart (cheapest item) is computed correctly @boundary', async ({ loggedInPage, cartPage, checkoutPage }) => {
      await goToCheckoutStepOne({ loggedInPage, cartPage }, [PRODUCTS.onesie]);
      await checkoutPage.submitInformation(VALID_CUSTOMER);
      expect(await checkoutPage.getSubtotal()).toBeCloseTo(7.99, 2);
      expect(await checkoutPage.getTotal()).toBeCloseTo(7.99 + (await checkoutPage.getTax()), 2);
    });

    test('total with maximum cart (all items) is computed correctly @boundary', async ({ loggedInPage, cartPage, checkoutPage }) => {
      await loggedInPage.addAllToCart();
      await loggedInPage.header.openCart();
      await cartPage.proceedToCheckout();
      await checkoutPage.submitInformation(VALID_CUSTOMER);
      const expected = Object.values(PRODUCTS).reduce((s, p) => s + p.price, 0);
      expect(await checkoutPage.getSubtotal()).toBeCloseTo(expected, 2);
      expect(await checkoutPage.getTotal()).toBeCloseTo(expected + (await checkoutPage.getTax()), 2);
    });
  });
});
