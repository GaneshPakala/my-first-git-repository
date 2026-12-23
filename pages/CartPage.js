const { BasePage } = require('./BasePage');
const { HeaderComponent } = require('./components/HeaderComponent');
const { slug } = require('./InventoryPage');

class CartPage extends BasePage {
  constructor(page) {
    super(page);
    this.header = new HeaderComponent(page);
    this.items = page.getByTestId('inventory-item');
    this.itemNames = page.getByTestId('inventory-item-name');
    this.checkoutButton = page.getByTestId('checkout');
    this.continueShoppingButton = page.getByTestId('continue-shopping');
  }

  removeButton(productName) {
    return this.page.getByTestId(`remove-${slug(productName)}`);
  }

  async removeItem(productName) {
    await this.removeButton(productName).click();
  }

  async getItemNames() {
    return this.itemNames.allInnerTexts();
  }

  async proceedToCheckout() {
    await this.checkoutButton.click();
  }

  async continueShopping() {
    await this.continueShoppingButton.click();
  }
}

module.exports = { CartPage };
