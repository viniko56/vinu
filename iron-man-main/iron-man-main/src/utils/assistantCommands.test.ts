import test from 'node:test';
import assert from 'node:assert/strict';
import { resolveAssistantCommand } from './assistantCommands';
import { getOfflinePortfolioAnswer } from '../data/portfolioKnowledge';

test('resolves voice navigation only to allowed portfolio pages', () => {
  assert.deepEqual(resolveAssistantCommand('Hey Jarvis, show my projects.'), {
    type: 'navigate',
    page: 'protocols',
    response: 'Opening the projects section.',
  });
  assert.equal(resolveAssistantCommand('JARVIS navigate to skills')?.type, 'navigate');
  assert.equal(resolveAssistantCommand('JARVIS show my experience')?.type, 'navigate');
  assert.equal(resolveAssistantCommand('JARVIS open contact section')?.type, 'navigate');
  assert.equal(resolveAssistantCommand('Jarvis scroll to top')?.type, 'navigate');
  assert.equal(resolveAssistantCommand('Jarvis open my GitHub')?.type, 'open_github');
});

test('answers common portfolio questions from existing data without inventing facts', () => {
  assert.match(getOfflinePortfolioAnswer('What technologies does Vinil use?'), /ReactJS/);
  assert.match(getOfflinePortfolioAnswer('Explain my projects'), /Power BI|Google Analytics|ReactJS/);
  assert.match(
    getOfflinePortfolioAnswer('Who is Vinil?'),
    /Coimbatore, India/
  );
  assert.match(getOfflinePortfolioAnswer('What is his favorite food?'), /do not have verified information/i);
});

test('does not turn unrelated text into a navigation action', () => {
  assert.equal(resolveAssistantCommand('What is the weather?'), null);
});
