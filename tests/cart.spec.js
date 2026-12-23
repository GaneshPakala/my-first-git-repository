const { test, expect } = require('../fixtures');
const { PRODUCTS } = require('../test-data/products');

test.describe('Cart', () => {
  test.describe('Positive', () => {
    test('added items appear in cart @smoke @positive', async ({ loggedInPage, cartPage, page }) => {
      await loggedInPage.addToCart(PRODUCTS.backpack.name);
      await loggedInPage.addToCart(PRODUCTS.bikeLight.name);
      await loggedInPage.header.openCart();
      await expect(page).toHaveURL(/cart\.html/);
      expect(await cartPage.getItemNames()).toEqual([PRODUCTS.backpack.name, PRODUCTS.bikeLight.name]);
    });

    test('remove item from cart @positive', async ({ loggedInPage, cartPage }) => {
      await loggedInPage.addToCart(PRODUCTS.backpack.name);
      await loggedInPage.addToCart(PRODUCTS.bikeLight.name);
      await loggedInPage.header.openCart();
      await cartPage.removeItem(PRODUCTS.backpack.name);
      await expect(cartPage.items).toHaveCount(1);
      await expect(cartPage.header.cartBadge).toHaveText('1');
    });

    test('continue shopping returns to inventory @positive', async ({ loggedInPage, cartPage, page }) => {
      await loggedInPage.header.openCart();
      await cartPage.continueShopping();
      await expect(page).toHaveURL(/inventory\.html/);
    });

    test('cart contents persist after navigating away @positive', async ({ loggedInPage, cartPage }) => {
      await loggedInPage.addToCart(PRODUCTS.onesie.name);
      await loggedInPage.header.openCart();
      await cartPage.continueShopping();
      await loggedInPage.header.openCart();
      expect(await cartPage.getItemNames()).toEqual([PRODUCTS.onesie.name]);
    });
  });

  test.describe('Negative', () => {
    test('empty cart renders no items @negative', async ({ loggedInPage, cartPage }) => {
      await loggedInPage.header.openCart();
      await expect(cartPage.items).toHaveCount(0);
    });

    // Known SauceDemo behaviour: checkout is NOT blocked for an empty cart.
    test('checkout with empty cart still opens step one (documents current behaviour) @negative', async ({ loggedInPage, cartPage, page }) => {
      await loggedInPage.header.openCart();
      await cartPage.proceedToCheckout();
      await expect(page).toHaveURL(/checkout-step-one\.html/);
    });
  });

  test.describe('Boundary', () => {
    test('cart with a single item (lower bound) @boundary', async ({ loggedInPage, cartPage }) => {
      await loggedInPage.addToCart(PRODUCTS.backpack.name);
      await loggedInPage.header.openCart();
      await expect(cartPage.items).toHaveCount(1);
    });

    test('cart with all 6 items (upper bound) @boundary', async ({ loggedInPage, cartPage }) => {
      await loggedInPage.addAllToCart();
      await loggedInPage.header.openCart();
      await expect(cartPage.items).toHaveCount(6);
    });

    test('removing the last item leaves an empty cart @boundary', async ({ loggedInPage, cartPage }) => {
      await loggedInPage.addToCart(PRODUCTS.backpack.name);
      await loggedInPage.header.openCart();
      await cartPage.removeItem(PRODUCTS.backpack.name);
      await expect(cartPage.items).toHaveCount(0);
      await expect(cartPage.header.cartBadge).toBeHidden();
    });
  });
});
