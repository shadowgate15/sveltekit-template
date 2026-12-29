import { describe, expect, test } from 'vitest';
import { errorMessage } from './errors.js';

describe('errorMessage', () => {
  test("returns an Error's message", () => {
    expect(errorMessage(new Error('disk full'))).toBe('disk full');
  });

  test('returns any other thrown value as a string', () => {
    expect(errorMessage('disk full')).toBe('disk full');
    expect(errorMessage(undefined)).toBe('undefined');
  });
});
