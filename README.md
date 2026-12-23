# SauceDemo – Playwright (JavaScript) automation

Tests for https://www.saucedemo.com using the Page Object Model.

```
pages/            Page objects (BasePage, LoginPage, InventoryPage, ProductDetailsPage, CartPage, CheckoutPage, components/HeaderComponent)
fixtures/         Custom Playwright fixtures that inject page objects + `loggedInPage`
test-data/        Users, error messages, products, checkout data
tests/            Specs: login, inventory, cart, checkout (each split into Positive / Negative / Boundary)
playwright.config.js
```

## Run
```
npm install
npx playwright install chrome msedge
npm test                 # Chrome + Edge
npm run test:chrome   # or test:edge
npm run test:smoke       # tags: @smoke @positive @negative @boundary
npm run report           # open HTML report
```
Override the target with `BASE_URL` (see `.env.example`).

## CI
`.github/workflows/playwright.yml` runs Chrome and Edge on push, pull request, manually, and daily (03:30 UTC), then emails the reports. Requires secrets `MAIL_USERNAME`, `MAIL_PASSWORD`, `MAIL_TO`.
