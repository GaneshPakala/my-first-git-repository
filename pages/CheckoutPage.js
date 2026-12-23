const { BasePage } = require('./BasePage');

/** Covers checkout step one (info), step two (overview) and the complete page. */
class CheckoutPage extends BasePage {
  constructor(page) {
    super(page);
    // Step one
    this.firstNameInput = page.getByTestId('firstName');
    this.lastNameInput = page.getByTestId('lastName');
    this.postalCodeInput = page.getByTestId('postalCode');
    this.continueButton = page.getByTestId('continue');
    this.cancelButton = page.getByTestId('cancel');
    this.errorMessage = page.getByTestId('error');
    // Step two
    this.itemNames = page.getByTestId('inventory-item-name');
    this.itemPrices = page.getByTestId('inventory-item-price');
    this.subtotalLabel = page.getByTestId('subtotal-label');
    this.taxLabel = page.getByTestId('tax-label');
    this.totalLabel = page.getByTestId('total-label');
    this.finishButton = page.getByTestId('finish');
    // Complete
    this.completeHeader = page.getByTestId('complete-header');
    this.completeText = page.getByTestId('complete-text');
    this.backHomeButton = page.getByTestId('back-to-products');
  }

  async fillInformation({ firstName, lastName, postalCode }) {
    await this.firstNameInput.fill(firstName);
    await this.lastNameInput.fill(lastName);
    await this.postalCodeInput.fill(postalCode);
  }

  async continue() {
    await this.continueButton.click();
  }

  async submitInformation(customer) {
    await this.fillInformation(customer);
    await this.continue();
  }

  async finish() {
    await this.finishButton.click();
  }

  async cancel() {
    await this.cancelButton.click();
  }

  /** Parses "Item total: $39.98" style labels into a number. */
  static parseAmount(text) {
    return Number(text.match(/\$([\d.]+)/)[1]);
  }

  async getSubtotal() {
    return CheckoutPage.parseAmount(await this.subtotalLabel.innerText());
  }

  async getTax() {
    return CheckoutPage.parseAmount(await this.taxLabel.innerText());
  }

  async getTotal() {
    return CheckoutPage.parseAmount(await this.totalLabel.innerText());
  }
}

module.exports = { CheckoutPage };
