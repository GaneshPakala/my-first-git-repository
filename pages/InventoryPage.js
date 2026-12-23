const { BasePage } = require('./BasePage');
const { HeaderComponent } = require('./components/HeaderComponent');

/** Converts a product name to the data-test slug used by SauceDemo buttons. */
const slug = (name) => name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

class InventoryPage extends BasePage {
  constructor(page) {
    super(page);
    this.header = new HeaderComponent(page);
    this.items = page.getByTestId('inventory-item');
    this.itemNames = page.getByTestId('inventory-item-name');
    this.itemPrices = page.getByTestId('inventory-item-price');
    this.sortDropdown = page.getByTestId('product-sort-container');
  }

  addButton(productName) {
    return this.page.getByTestId(`add-to-cart-${slug(productName)}`);
  }

  removeButton(productName) {
    return this.page.getByTestId(`remove-${slug(productName)}`);
  }

  async addToCart(productName) {
    await this.addButton(productName).click();
  }

  async removeFromCart(productName) {
    await this.removeButton(productName).click();
  }

  async addAllToCart() {
    const buttons = this.page.locator('[data-test^="add-to-cart"]');
    while ((await buttons.count()) > 0) {
      await buttons.first().click();
    }
  }

  async openProduct(productName) {
    await this.itemNames.filter({ hasText: productName }).click();
  }

  async sortBy(value) {
    await this.sortDropdown.selectOption(value); // az | za | lohi | hilo
  }

  async getProductNames() {
    return this.itemNames.allInnerTexts();
  }

  async getProductPrices() {
    const texts = await this.itemPrices.allInnerTexts();
    return texts.map((t) => Number(t.replace('$', '')));
  }
}

module.exports = { InventoryPage, slug };
