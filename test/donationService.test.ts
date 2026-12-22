import { createDonationService, Deps } from '../src/services/donationService';

const makeDeps = (count: number): Deps => ({
  saveDonation: jest.fn().mockResolvedValue(undefined),
  countDonations: jest.fn().mockResolvedValue(count),
  sendThankYou: jest.fn().mockResolvedValue(undefined),
  logger: { info: jest.fn(), error: jest.fn() },
});

const input = { userId: 'u-123', amountPence: 1000 };

describe('donationService', () => {
  it('saves the donation and returns the count', async () => {
    const deps = makeDeps(1);
    const result = await createDonationService(deps).createDonation(input);

    expect(deps.saveDonation).toHaveBeenCalledWith(
      expect.objectContaining({ userId: 'u-123', amountPence: 1000 })
    );
    expect(result.donationCount).toBe(1);
  });

  it('does not send a thank-you after 1 donation', async () => {
    const deps = makeDeps(1);
    await createDonationService(deps).createDonation(input);
    expect(deps.sendThankYou).not.toHaveBeenCalled();
  });

  it('sends a thank-you at 2 donations', async () => {
    const deps = makeDeps(2);
    await createDonationService(deps).createDonation(input);
    expect(deps.sendThankYou).toHaveBeenCalledWith('u-123');
  });

  it('does not send a thank-you after 3 donations', async () => {
    const deps = makeDeps(3);
    await createDonationService(deps).createDonation(input);
    expect(deps.sendThankYou).not.toHaveBeenCalled();
  });

  it('still succeeds and logs an error if the thank-you fails', async () => {
    const deps = makeDeps(2);
    (deps.sendThankYou as jest.Mock).mockRejectedValue(new Error('SNS down'));

    const result = await createDonationService(deps).createDonation(input);

    expect(result.donationCount).toBe(2);
    expect(deps.logger.error).toHaveBeenCalled();
  });

  it('throws if saving fails', async () => {
    const deps = makeDeps(1);
    (deps.saveDonation as jest.Mock).mockRejectedValue(new Error('DynamoDB down'));

    await expect(createDonationService(deps).createDonation(input)).rejects.toThrow('DynamoDB down');
  });
});
