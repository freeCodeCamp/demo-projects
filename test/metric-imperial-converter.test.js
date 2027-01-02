/* eslint-env jest */
const portMap = require('../port-map.json');
const { baseUrl } = require('./jest-utils.js');

const BASE_URL = baseUrl(portMap['metric-imperial-converter']);

async function convert(input) {
  const url = new URL('/api/convert', BASE_URL);
  url.searchParams.set('input', input);
  const response = await fetch(url);
  expect(response.status).toBe(200);
  return response;
}

describe('Metric-Imperial Converter GET /api/convert', () => {
  it.each`
    input         | initNum | initUnit | returnNum   | returnUnit
    ${'4gal'}     | ${4}    | ${'gal'} | ${15.14164} | ${'L'}
    ${'10l'}      | ${10}   | ${'L'}   | ${2.64172}  | ${'gal'}
    ${'3.1mi'}    | ${3.1}  | ${'mi'}  | ${4.98895}  | ${'km'}
    ${'1/2KM'}    | ${0.5}  | ${'km'}  | ${0.31069}  | ${'mi'}
    ${'5.4/3lbs'} | ${1.8}  | ${'lbs'} | ${0.81647}  | ${'kg'}
    ${'kg'}       | ${1}    | ${'kg'}  | ${2.20462}  | ${'lbs'}
  `('converts $input to $returnUnit', async ({ input, ...expected }) => {
    const response = await convert(input);
    expect(await response.json()).toMatchObject(expected);
  });

  it('spells out the units and displays five decimal places', async () => {
    const response = await convert('10gal');
    const result = await response.json();
    expect(result.string).toBe('10 gallons converts to 37.85410 liters');
  });

  it.each([
    ['32g', 'invalid unit'],
    ['3/7.2/4kg', 'invalid number'],
    ['1/0km', 'invalid number'],
    ['3/7.2/4min', 'invalid number and unit']
  ])('rejects %s with "%s"', async (input, message) => {
    const response = await convert(input);
    expect(await response.text()).toBe(message);
  });
});
