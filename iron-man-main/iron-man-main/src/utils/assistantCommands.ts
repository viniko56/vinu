import { getOfflinePortfolioAnswer } from '../data/portfolioKnowledge';

export type AssistantPage =
  | 'hero'
  | 'terminal'
  | 'protocols'
  | 'skills'
  | 'experience'
  | 'contact';

export type AssistantCommand =
  | { type: 'navigate'; page: AssistantPage; response: string }
  | { type: 'open_github'; response: string }
  | { type: 'answer'; response: string; page?: AssistantPage };

const stripWakePhrase = (input: string) =>
  input
    .trim()
    .replace(/^(?:hey\s+)?jarvis[\s,:-]*/i, '')
    .replace(/[.!?]+$/g, '')
    .trim()
    .toLowerCase();

export function resolveAssistantCommand(input: string): AssistantCommand | null {
  const phrase = stripWakePhrase(input);
  if (!phrase) return null;

  if (/\b(github)\b/.test(phrase) && /\b(open|show|visit|go to|navigate)\b/.test(phrase)) {
    return { type: 'open_github', response: 'Opening Vinil’s GitHub profile.' };
  }

  if (/\b(scroll|go|back|return)\b.*\b(top|home)\b/.test(phrase)) {
    return { type: 'navigate', page: 'hero', response: 'Taking you to the top of the portfolio.' };
  }

  if (/\b(projects?|protocols?)\b/.test(phrase) && /\b(show|open|view|navigate|go to)\b/.test(phrase)) {
    return { type: 'navigate', page: 'protocols', response: 'Opening the projects section.' };
  }

  if (/\b(skills?|capabilities)\b/.test(phrase) && /\b(show|open|view|navigate|go to)\b/.test(phrase)) {
    return { type: 'navigate', page: 'skills', response: 'Opening the capabilities section.' };
  }

  if (/\b(experience|career|work history)\b/.test(phrase) && /\b(show|open|view|navigate|go to|tell me)\b/.test(phrase)) {
    return { type: 'navigate', page: 'experience', response: 'Opening the experience section.' };
  }

  if (/\b(contact|contact section|contact vinil)\b/.test(phrase) && /\b(open|show|view|navigate|go to|how do i|contact)\b/.test(phrase)) {
    return { type: 'navigate', page: 'contact', response: 'Opening the contact section.' };
  }

  if (/\b(introduce|who is vinil|tell me about vinil|tell me about this portfolio)\b/.test(phrase)) {
    return {
      type: 'answer',
      response: getOfflinePortfolioAnswer(phrase),
      page: 'hero',
    };
  }

  if (/\b(explain|describe)\b.*\b(projects?|technologies|tech stack)\b/.test(phrase)) {
    return {
      type: 'answer',
      response: getOfflinePortfolioAnswer(phrase),
      page: /\bprojects?\b/.test(phrase) ? 'protocols' : 'skills',
    };
  }

  return null;
}
