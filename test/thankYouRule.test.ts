import { shouldSendThankYou } from '../src/domain/thankYouRule';

describe('shouldSendThankYou', () => {
  it('returns false after 1 donation', () => {
    expect(shouldSendThankYou(1)).toBe(false);
  });

  it('returns true at  2 donations', () => {
    expect(shouldSendThankYou(2)).toBe(true);
  });

  it('returns false after 3 donations (already thanked)', () => {
    expect(shouldSendThankYou(3)).toBe(false);
  });
});
