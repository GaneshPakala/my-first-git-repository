const { test, expect } = require('../fixtures');
const { PRODUCTS, TOTAL_PRODUCTS } = require('../test-data/products');

const sortedCopy = (arr, cmp) => [...arr].sort(cmp);

test.describe('Inventory', () => {
  test.describe('Positive', () => {
    test('lists all products with name and price @smoke @positive', async ({ loggedInPage }) => {
      await expect(loggedInPage.items).toHaveCount(TOTAL_PRODUCTS);
      const names = await loggedInPage.getProductNames();
      expect(names).toEqual(expect.arrayContaining(Object.values(PRODUCTS).map((p) => p.name)));
    });

    test('product prices match catalogue @positive', async ({ loggedInPage }) => {
      for (const { name, price } of Object.values(PRODUCTS)) {
        const row = loggedInPage.items.filter({ hasText: name });
        await expect(row.getByTestId('inventory-item-price')).toHaveText(`$${price}`);
      }
    });

    test('sort by name A to Z @positive', async ({ loggedInPage }) => {
      await loggedInPage.sortBy('az');
      const names = await loggedInPage.getProductNames();
      expect(names).toEqual(sortedCopy(names, (a, b) => a.localeCompare(b)));
    });

    test('sort by name Z to A @positive', async ({ loggedInPage }) => {
      await loggedInPage.sortBy('za');
      const names = await loggedInPage.getProductNames();
      expect(names).toEqual(sortedCopy(names, (a, b) => b.localeCompare(a)));
    });

    test('sort by price low to high @positive', async ({ loggedInPage }) => {
      await loggedInPage.sortBy('lohi');
      const prices = await loggedInPage.getProductPrices();
      expect(prices).toEqual(sortedCopy(prices, (a, b) => a - b));
    });

    test('sort by price high to low @positive', async ({ loggedInPage }) => {
      await loggedInPage.sortBy('hilo');
      const prices = await loggedInPage.getProductPrices();
      expect(prices).toEqual(sortedCopy(prices, (a, b) => b - a));
    });

    test('product details page shows matching info @positive', async ({ loggedInPage, productDetailsPage, page }) => {
      await loggedInPage.openProduct(PRODUCTS.backpack.name);
      await expect(page).toHaveURL(/inventory-item\.html\?id=\d+/);
      await expect(productDetailsPage.name).toHaveText(PRODUCTS.backpack.name);
      await expect(productDetailsPage.price).toHaveText(`$${PRODUCTS.backpack.price}`);
      await productDetailsPage.backButton.click();
      await expect(page).toHaveURL(/inventory\.html/);
    });

    test('add to cart toggles button to Remove and updates badge @smoke @positive', async ({ loggedInPage }) => {
      await loggedInPage.addToCart(PRODUCTS.backpack.name);
      await expect(loggedInPage.removeButton(PRODUCTS.backpack.name)).toBeVisible();
      await expect(loggedInPage.header.cartBadge).toHaveText('1');
    });

    test('remove from inventory page clears badge @positive', async ({ loggedInPage }) => {
      await loggedInPage.addToCart(PRODUCTS.backpack.name);
      await loggedInPage.removeFromCart(PRODUCTS.backpack.name);
      await expect(loggedInPage.header.cartBadge).toBeHidden();
      await expect(loggedInPage.addButton(PRODUCTS.backpack.name)).toBeVisible();
    });

    test('reset app state empties the cart @positive', async ({ loggedInPage }) => {
      await loggedInPage.addToCart(PRODUCTS.onesie.name);
      await loggedInPage.header.resetAppState();
      await loggedInPage.page.reload();
      await expect(loggedInPage.header.cartBadge).toBeHidden();
    });
  });

  test.describe('Negative', () => {
    test('invalid product id does not show a real product @negative', async ({ loggedInPage, productDetailsPage, page }) => {
      await page.goto('/inventory-item.html?id=9999');
      // SauceDemo renders a placeholder price ("$√-1") rather than a 404.
      await expect(productDetailsPage.price).not.toHaveText(/^\$\d+(\.\d{2})?$/);
    });

    test('cart state persists across page reload @negative', async ({ loggedInPage, page }) => {
      await loggedInPage.addToCart(PRODUCTS.backpack.name);
      await page.reload();
      await expect(loggedInPage.header.cartBadge).toHaveText('1');
    });
  });

  test.describe('Boundary', () => {
    test('adding all 6 products shows badge 6 (upper bound) @boundary', async ({ loggedInPage }) => {
      await loggedInPage.addAllToCart();
      await expect(loggedInPage.header.cartBadge).toHaveText(String(TOTAL_PRODUCTS));
    });

    test('badge is hidden at zero items (lower bound) @boundary', async ({ loggedInPage }) => {
      await expect(loggedInPage.header.cartBadge).toBeHidden();
    });

    test('lowest and highest price sit at sort extremes @boundary', async ({ loggedInPage }) => {
      await loggedInPage.sortBy('lohi');
      let prices = await loggedInPage.getProductPrices();
      expect(prices[0]).toBe(PRODUCTS.onesie.price);
      expect(prices.at(-1)).toBe(PRODUCTS.fleeceJacket.price);
      await loggedInPage.sortBy('hilo');
      prices = await loggedInPage.getProductPrices();
      expect(prices[0]).toBe(PRODUCTS.fleeceJacket.price);
    });
  });
});
