const { test, expect } = require('../fixtures');
const { USERS, ERRORS } = require('../test-data/users');

test.describe('Login', () => {
  test.beforeEach(async ({ loginPage }) => {
    await loginPage.open();
  });

  test.describe('Positive', () => {
    test('standard user can log in @smoke @positive', async ({ loginPage, inventoryPage, page }) => {
      await loginPage.login(USERS.standard.username, USERS.standard.password);
      await expect(page).toHaveURL(/inventory\.html/);
      await expect(inventoryPage.header.title).toHaveText('Products');
    });

    for (const key of ['problem', 'performanceGlitch']) {
      test(`${USERS[key].username} can log in @positive`, async ({ loginPage, page }) => {
        await loginPage.login(USERS[key].username, USERS[key].password);
        await expect(page).toHaveURL(/inventory\.html/);
      });
    }

    test('login via Enter key @positive', async ({ loginPage, page }) => {
      await loginPage.usernameInput.fill(USERS.standard.username);
      await loginPage.passwordInput.fill(USERS.standard.password);
      await loginPage.passwordInput.press('Enter');
      await expect(page).toHaveURL(/inventory\.html/);
    });

    test('user can log out and is returned to login @positive', async ({ loginPage, inventoryPage, page }) => {
      await loginPage.login(USERS.standard.username, USERS.standard.password);
      await inventoryPage.header.logout();
      await expect(page).toHaveURL(/\/$/);
      await expect(loginPage.loginButton).toBeVisible();
    });

    test('password field masks input @positive', async ({ loginPage }) => {
      await expect(loginPage.passwordInput).toHaveAttribute('type', 'password');
    });
  });

  test.describe('Negative', () => {
    test('locked out user is rejected @smoke @negative', async ({ loginPage }) => {
      await loginPage.login(USERS.lockedOut.username, USERS.lockedOut.password);
      await expect(loginPage.errorMessage).toHaveText(ERRORS.lockedOut);
    });

    test('wrong password @negative', async ({ loginPage }) => {
      await loginPage.login(USERS.standard.username, 'wrong_password');
      await expect(loginPage.errorMessage).toHaveText(ERRORS.invalidCredentials);
    });

    test('unknown username @negative', async ({ loginPage }) => {
      await loginPage.login('no_such_user', USERS.standard.password);
      await expect(loginPage.errorMessage).toHaveText(ERRORS.invalidCredentials);
    });

    test('empty username and password @negative', async ({ loginPage }) => {
      await loginPage.login('', '');
      await expect(loginPage.errorMessage).toHaveText(ERRORS.usernameRequired);
    });

    test('empty username only @negative', async ({ loginPage }) => {
      await loginPage.login('', USERS.standard.password);
      await expect(loginPage.errorMessage).toHaveText(ERRORS.usernameRequired);
    });

    test('empty password only @negative', async ({ loginPage }) => {
      await loginPage.login(USERS.standard.username, '');
      await expect(loginPage.errorMessage).toHaveText(ERRORS.passwordRequired);
    });

    test('credentials are case sensitive @negative', async ({ loginPage }) => {
      await loginPage.login('STANDARD_USER', 'SECRET_SAUCE');
      await expect(loginPage.errorMessage).toHaveText(ERRORS.invalidCredentials);
    });

    test('SQL injection payload is rejected @negative', async ({ loginPage }) => {
      await loginPage.login("' OR '1'='1", "' OR '1'='1");
      await expect(loginPage.errorMessage).toHaveText(ERRORS.invalidCredentials);
    });

    test('XSS payload is rejected @negative', async ({ loginPage }) => {
      await loginPage.login('<script>alert(1)</script>', 'x');
      await expect(loginPage.errorMessage).toHaveText(ERRORS.invalidCredentials);
    });

    test('error can be dismissed @negative', async ({ loginPage }) => {
      await loginPage.login('', '');
      await expect(loginPage.errorMessage).toBeVisible();
      await loginPage.dismissError();
      await expect(loginPage.errorMessage).toBeHidden();
    });

    test('inventory is inaccessible without login @negative', async ({ loginPage, page }) => {
      await page.goto('/inventory.html');
      await expect(page).toHaveURL(/\/$/);
      await expect(loginPage.errorMessage).toHaveText(ERRORS.notLoggedIn);
    });

    test('session ends after logout (back navigation is blocked) @negative', async ({ loginPage, inventoryPage, page }) => {
      await loginPage.login(USERS.standard.username, USERS.standard.password);
      await inventoryPage.header.logout();
      await page.goto('/inventory.html');
      await expect(loginPage.errorMessage).toBeVisible();
    });
  });

  test.describe('Boundary', () => {
    test('whitespace-only credentials @boundary', async ({ loginPage }) => {
      await loginPage.login(' ', ' ');
      await expect(loginPage.errorMessage).toHaveText(ERRORS.invalidCredentials);
    });

    test('username with leading/trailing spaces is not trimmed @boundary', async ({ loginPage }) => {
      await loginPage.login(` ${USERS.standard.username} `, USERS.standard.password);
      await expect(loginPage.errorMessage).toHaveText(ERRORS.invalidCredentials);
    });

    test('single character credentials @boundary', async ({ loginPage }) => {
      await loginPage.login('a', 'b');
      await expect(loginPage.errorMessage).toHaveText(ERRORS.invalidCredentials);
    });

    test('very long (1000 chars) credentials are handled @boundary', async ({ loginPage }) => {
      await loginPage.login('u'.repeat(1000), 'p'.repeat(1000));
      await expect(loginPage.errorMessage).toHaveText(ERRORS.invalidCredentials);
    });

    test('username one character short of valid @boundary', async ({ loginPage }) => {
      await loginPage.login(USERS.standard.username.slice(0, -1), USERS.standard.password);
      await expect(loginPage.errorMessage).toHaveText(ERRORS.invalidCredentials);
    });

    test('username with one extra character @boundary', async ({ loginPage }) => {
      await loginPage.login(`${USERS.standard.username}x`, USERS.standard.password);
      await expect(loginPage.errorMessage).toHaveText(ERRORS.invalidCredentials);
    });

    test('unicode and emoji credentials @boundary', async ({ loginPage }) => {
      await loginPage.login('用户😀', 'пароль😀');
      await expect(loginPage.errorMessage).toHaveText(ERRORS.invalidCredentials);
    });
  });
});
