const { BasePage } = require('./BasePage');

class ProductDetailsPage extends BasePage {
  constructor(page) {
    super(page);
    this.name = page.getByTestId('inventory-item-name');
    this.description = page.getByTestId('inventory-item-desc');
    this.price = page.getByTestId('inventory-item-price');
    this.addButton = page.locator('[data-test^="add-to-cart"]');
    this.removeButton = page.locator('[data-test^="remove"]');
    this.backButton = page.getByTestId('back-to-products');
  }
}

module.exports = { ProductDetailsPage };
