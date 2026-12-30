// TODO: Remove once types for Jest are recognized
/* eslint-disable no-undef */
const portMap = require('../port-map.json');
const timestampMicroservicePort = portMap['timestamp-microservice'];
const { baseUrl } = require('./jest-utils.js');

const BASE_URL = baseUrl(timestampMicroservicePort);

describe('timestamp microservice', () => {
  it('should return unix and utc timestamps for a valid date string', async () => {
    const response = await fetch(new URL('/api/2016-12-25', BASE_URL));
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data).toEqual({
      unix: 1482624000000,
      utc: 'Sun, 25 Dec 2016 00:00:00 GMT'
    });
  });

  it('should return unix and utc timestamps for a valid unix timestamp', async () => {
    const response = await fetch(new URL('/api/1451001600000', BASE_URL));
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data).toEqual({
      unix: 1451001600000,
      utc: 'Fri, 25 Dec 2015 00:00:00 GMT'
    });
  });

  it('should parse a date string with a timezone', async () => {
    const response = await fetch(
      new URL('/api/05 October 2011, GMT', BASE_URL)
    );
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data).toEqual({
      unix: 1317772800000,
      utc: 'Wed, 05 Oct 2011 00:00:00 GMT'
    });
  });

  it('should return an error object for an invalid date string', async () => {
    const response = await fetch(new URL('/api/this-is-not-a-date', BASE_URL));
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data).toEqual({ error: 'Invalid Date' });
  });

  it('should return the current time when no date parameter is provided', async () => {
    const now = Date.now();
    const response = await fetch(new URL('/api', BASE_URL));
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(Math.abs(data.unix - now)).toBeLessThan(20000);
    expect(Math.abs(new Date(data.utc).getTime() - now)).toBeLessThan(20000);
  });

  it('should support the legacy /api/timestamp/:date? route', async () => {
    const response = await fetch(
      new URL('/api/timestamp/2015-12-25', BASE_URL)
    );
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data).toEqual({
      unix: 1451001600000,
      utc: 'Fri, 25 Dec 2015 00:00:00 GMT'
    });
  });

  it('should return 404 for unknown routes', async () => {
    const response = await fetch(new URL('/non-existent-route', BASE_URL));
    const text = await response.text();

    expect(response.status).toBe(404);
    expect(text).toBe('Not Found');
  });
});
