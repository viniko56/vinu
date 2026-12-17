import test from 'node:test';
import assert from 'node:assert/strict';
import { handler } from './jarvis-assistant';

test('assistant endpoint requires POST', async () => {
  const response = await handler({ httpMethod: 'GET', body: null });
  assert.equal(response.statusCode, 405);
});

test('assistant endpoint limits requests per client IP', async () => {
  const ip = `test-${Date.now()}-${Math.random()}`;
  let response = await handler({
    httpMethod: 'POST',
    headers: { 'x-nf-client-connection-ip': ip },
    body: '{}',
  });
  for (let request = 1; request < 12; request += 1) {
    response = await handler({
      httpMethod: 'POST',
      headers: { 'x-nf-client-connection-ip': ip },
      body: '{}',
    });
  }
  assert.equal(response.statusCode, 400);

  const rateLimited = await handler({
    httpMethod: 'POST',
    headers: { 'x-nf-client-connection-ip': ip },
    body: '{}',
  });
  assert.equal(rateLimited.statusCode, 429);
});
