/**
 * Base class for all page objects. Holds shared behaviour only.
 */
class BasePage {
  /** @param {import('@playwright/test').Page} page */
  constructor(page) {
    this.page = page;
  }

  async goto(path = '/') {
    await this.page.goto(path);
  }

  async waitForUrl(pattern) {
    await this.page.waitForURL(pattern);
  }

  get url() {
    return this.page.url();
  }
}

module.exports = { BasePage };
