import { randomUUID } from 'crypto';
import { DonationInput } from '../domain/validation';
import { shouldSendThankYou } from '../domain/thankYouRule';

export type Donation = DonationInput & { donationId: string; createdAt: string };

export type Deps = {
  saveDonation: (donation: Donation) => Promise<void>;
  countDonations: (userId: string) => Promise<number>;
  sendThankYou: (userId: string) => Promise<void>;
  logger: { info: (msg: string, extra?: object) => void; error: (msg: string, extra?: object) => void };
};

export const createDonationService = (deps: Deps) => ({
  async createDonation(input: DonationInput) {
    const donation: Donation = {
      ...input,
      donationId: randomUUID(),
      createdAt: new Date().toISOString(),
    };

    await deps.saveDonation(donation);
    const donationCount = await deps.countDonations(input.userId);
    deps.logger.info('Donation saved', { userId: input.userId, donationId: donation.donationId, donationCount });

    if (shouldSendThankYou(donationCount)) {
      try {
        await deps.sendThankYou(input.userId);
        deps.logger.info('Thank-you sent', { userId: input.userId });
      } catch (error) {
        deps.logger.error('Failed to send thank-you', {
          userId: input.userId,
          donationId: donation.donationId,
          error: (error as Error).message,
        });
      }
    }

    return { ...donation, donationCount };
  },
});
