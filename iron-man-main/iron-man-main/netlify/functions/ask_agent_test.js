import assert from 'node:assert/strict';
import test from 'node:test';
import { env } from 'node:process';
import { handler } from './ask-agent.ts';

test('rejects methods other than POST', async () => {
  const response = await handler({ httpMethod: 'GET', body: null });
  assert.equal(response.statusCode, 405);
});

test('rejects invalid JSON and missing questions', async () => {
  const malformed = await handler({ httpMethod: 'POST', body: '{' });
  assert.equal(malformed.statusCode, 400);

  const missingQuestion = await handler({ httpMethod: 'POST', body: '{}' });
  assert.equal(missingQuestion.statusCode, 400);

  const nonObject = await handler({ httpMethod: 'POST', body: 'null' });
  assert.equal(nonObject.statusCode, 400);
});

test('rejects oversized questions before calling the AI service', async () => {
  const response = await handler({
    httpMethod: 'POST',
    body: JSON.stringify({ question: 'x'.repeat(1601) }),
  });
  assert.equal(response.statusCode, 400);
});

test('requires a server-side Gemini key', async () => {
  const originalKey = env.GEMINI_API_KEY;
  delete env.GEMINI_API_KEY;
  try {
    const response = await handler({
      httpMethod: 'POST',
      body: JSON.stringify({ question: 'What is the capital of Japan?' }),
    });
    assert.equal(response.statusCode, 503);
  } finally {
    if (originalKey === undefined) delete env.GEMINI_API_KEY;
    else env.GEMINI_API_KEY = originalKey;
  }
});
