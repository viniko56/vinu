import test from 'node:test';
import assert from 'node:assert/strict';
import { queryJarvis, QUICK_TERMINAL_PROMPTS } from './jarvisEngine';

test('all canonical quick prompts resolve to specific intents without fallback', () => {
  assert.equal(QUICK_TERMINAL_PROMPTS.length, 11);
  for (const prompt of QUICK_TERMINAL_PROMPTS) {
    const result = queryJarvis(prompt);
    assert.notEqual(result.intentId, 'fallback', `Prompt "${prompt}" fell back unexpectedly`);
    assert.notEqual(result.intentId, 'empty');
    assert.ok(result.answer.length > 40);
    assert.ok(result.highlights.length >= 2);
    assert.ok(result.reactorIntensity >= 1.0);
  }
});

test('project delivery prompt explains a practical workflow beyond role summaries', () => {
  const result = queryJarvis('How do you approach project delivery?');

  assert.equal(result.intentId, 'project-approach');
  assert.match(result.answer, /dataLayer/i);
  assert.match(result.answer, /payloads/i);
  assert.ok(result.highlights.length >= 3);
});

test('handles freeform keyword questions accurately', () => {
  const abbvie = queryJarvis('What did Vinil build for AbbVie?');
  assert.equal(abbvie.intentId, 'projects');
  assert.ok(abbvie.highlights.some((h) => h.includes('AbbVie')));

  const gtm = queryJarvis('How does he structure dataLayer triggers?');
  assert.equal(gtm.intentId, 'gtm-implementations');
  assert.ok(gtm.answer.includes('Google Tag Manager'));

  const visa = queryJarvis('Does he need work permit sponsorship?');
  assert.equal(visa.intentId, 'visa-sponsorship');
});

test('handles empty input and unknown input gracefully', () => {
  const empty = queryJarvis('   ');
  assert.equal(empty.intentId, 'empty');

  const unknown = queryJarvis('quantum flux capacitor recipe');
  assert.equal(unknown.intentId, 'fallback');
  assert.ok(unknown.suggestedFollowUps.length > 0);
});
