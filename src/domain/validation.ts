export type DonationInput = { userId: string; amountPence: number };

export type ValidationResult =
  | { ok: true; value: DonationInput }
  | { ok: false; error: 'INVALID_JSON' | 'INVALID_USER_ID' | 'INVALID_AMOUNT' };

const MAX_AMOUNT_PENCE = 1_000_000; // £10,000

export const validateDonation = (body: string | null): ValidationResult => {
  if (!body) return { ok: false, error: 'INVALID_JSON' };

  let data: any;
  try {
    data = JSON.parse(body);
  } catch {
    return { ok: false, error: 'INVALID_JSON' };
  }

  if (typeof data.userId !== 'string' || data.userId.trim() === '') {
    return { ok: false, error: 'INVALID_USER_ID' };
  }

  const amount = data.amountPence;
  if (!Number.isInteger(amount) || amount < 1 || amount > MAX_AMOUNT_PENCE) {
    return { ok: false, error: 'INVALID_AMOUNT' };
  }

  return { ok: true, value: { userId: data.userId, amountPence: amount } };
};
