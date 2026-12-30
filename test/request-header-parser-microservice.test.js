// TODO: Remove once types for Jest are recognized
/* eslint-disable no-undef */
const portMap = require('../port-map.json');
const requestHeaderParserPort = portMap['request-header-parser-microservice'];
const { baseUrl } = require('./jest-utils.js');

const BASE_URL = baseUrl(requestHeaderParserPort);

describe('request header parser microservice', () => {
  it('should return ipaddress, language, and software from /api/whoami', async () => {
    const response = await fetch(new URL('/api/whoami', BASE_URL), {
      headers: {
        'accept-language': 'en-US,en;q=0.9',
        'user-agent': 'freeCodeCamp-test-agent/1.0'
      }
    });
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(typeof data.ipaddress).toBe('string');
    expect(data.ipaddress.length).toBeGreaterThan(0);
    expect(data.language).toBe('en-US,en;q=0.9');
    expect(data.software).toBe('freeCodeCamp-test-agent/1.0');
  });

  it('should respect X-Forwarded-For when trust proxy is enabled', async () => {
    const response = await fetch(new URL('/api/whoami', BASE_URL), {
      headers: {
        'x-forwarded-for': '203.0.113.42'
      }
    });
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.ipaddress).toBe('203.0.113.42');
  });

  it('should return 404 for unknown routes', async () => {
    const response = await fetch(new URL('/non-existent-route', BASE_URL));
    const text = await response.text();

    expect(response.status).toBe(404);
    expect(text).toBe('Not Found');
  });
});
