const test = require('node:test');
const assert = require('node:assert/strict');

const { extractAddress } = require('./addressExtractor');

test('returns plain addresses unchanged', () => {
  assert.equal(extractAddress('550 Madison Ave, Manhattan, NY'), '550 Madison Ave, Manhattan, NY');
});

test('extracts clean address from Zillow homedetails URL', () => {
  assert.equal(
    extractAddress('https://www.zillow.com/homedetails/123-Main-St-Brooklyn-NY-11201/12345_zpid/'),
    '123 Main St, Brooklyn, NY 11201'
  );
});

test('extracts clean address from Zillow homes URL with avenue letter', () => {
  assert.equal(
    extractAddress('https://www.zillow.com/homes/3907-Avenue-S-Brooklyn-NY-11234_rb/'),
    '3907 Avenue S, Brooklyn, NY 11234'
  );
});
