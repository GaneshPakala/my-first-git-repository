const VALID_CUSTOMER = { firstName: 'John', lastName: 'Doe', postalCode: '12345' };

const BOUNDARY_CUSTOMERS = {
  singleChar: { firstName: 'A', lastName: 'B', postalCode: '1' },
  longValues: {
    firstName: 'F'.repeat(255),
    lastName: 'L'.repeat(255),
    postalCode: '9'.repeat(50),
  },
  specialChars: { firstName: "O'Brien-Smith", lastName: 'Zoë <b>&</b>', postalCode: 'SW1A 1AA' },
  whitespaceOnly: { firstName: ' ', lastName: ' ', postalCode: ' ' },
};

module.exports = { VALID_CUSTOMER, BOUNDARY_CUSTOMERS };
