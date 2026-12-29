/**
 * Dynamic test data generators and parameterized test cases.
 */

export function generateUniquePrompt(prefix = 'E2E Test'): string {
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  const rand = Math.random().toString(36).substring(2, 7);
  return `${prefix} [${timestamp}-${rand}]: Summarize what you can help me with in one sentence.`;
}

export const CHAT_PROMPT_CASES = [
  {
    name: 'simple greeting',
    prompt: 'Hello! Who are you?',
    expectNonEmptyResponse: true,
  },
  {
    name: 'structured list request',
    prompt: 'List 3 benefits of automated UI testing.',
    expectNonEmptyResponse: true,
  },
  {
    name: 'code snippet request',
    prompt: 'Write a 2-line TypeScript function that adds two numbers.',
    expectNonEmptyResponse: true,
  },
];

export const EDGE_CASE_INPUTS = [
  {
    name: 'special characters & symbols',
    input: 'Test special chars: !@#$%^&*()_+-=[]{}|;:\'",.<>?/`~',
  },
  {
    name: 'unicode & emojis',
    input: 'Unicode test: 🚀✨🤖 日本語テスト café naïve',
  },
  {
    name: 'XSS-like payload (should render safely as text)',
    input: '<script>window.__xss_executed=true</script><img src=x onerror=alert(1)>',
  },
  {
    name: 'multiline prompt',
    input: 'Line 1: Context\nLine 2: Question\nLine 3: Please reply briefly.',
  },
];
