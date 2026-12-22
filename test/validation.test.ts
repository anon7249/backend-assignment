import { validateDonation } from '../src/domain/validation';

describe('validateDonation', () => {
  it('accepts a valid donation', () => {
    const result = validateDonation('{"userId":"u-123","amountPence":1000}');
    expect(result).toEqual({ ok: true, value: { userId: 'u-123', amountPence: 1000 } });
  });

  it('rejects invalid JSON', () => {
    const result = validateDonation('{not json');
    expect(result).toEqual({ ok: false, error: 'INVALID_JSON' });
  });

  it('rejects a missing body', () => {
    const result = validateDonation(null);
    expect(result).toEqual({ ok: false, error: 'INVALID_JSON' });
  });

  it('rejects a missing userId', () => {
    const result = validateDonation('{"amountPence":1000}');
    expect(result).toEqual({ ok: false, error: 'INVALID_USER_ID' });
  });

  it('rejects an empty userId', () => {
    const result = validateDonation('{"userId":"","amountPence":1000}');
    expect(result).toEqual({ ok: false, error: 'INVALID_USER_ID' });
  });

  it('rejects a zero amount', () => {
    const result = validateDonation('{"userId":"u-123","amountPence":0}');
    expect(result).toEqual({ ok: false, error: 'INVALID_AMOUNT' });
  });

  it('rejects a decimal amount', () => {
    const result = validateDonation('{"userId":"u-123","amountPence":10.5}');
    expect(result).toEqual({ ok: false, error: 'INVALID_AMOUNT' });
  });

  it('rejects an amount over the limit', () => {
    const result = validateDonation('{"userId":"u-123","amountPence":1000001}');
    expect(result).toEqual({ ok: false, error: 'INVALID_AMOUNT' });
  });
});
