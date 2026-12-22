import { mockClient } from 'aws-sdk-client-mock';
import { DynamoDBClient, PutItemCommand, QueryCommand } from '@aws-sdk/client-dynamodb';
import { unmarshall } from '@aws-sdk/util-dynamodb';
import { createDonationRepository } from '../src/repositories/donationRepository';

const ddbMock = mockClient(DynamoDBClient);
const repo = createDonationRepository(new DynamoDBClient({}), 'DonationsTable');

const donation = {
  userId: 'u-123',
  amountPence: 1000,
  donationId: 'd-1',
  createdAt: '2026-12-22T18:00:00.000Z',
};

beforeEach(() => ddbMock.reset());

describe('donationRepository', () => {
  it('saves a donation with the right keys', async () => {
    ddbMock.on(PutItemCommand).resolves({});

    await repo.saveDonation(donation);

    const input = ddbMock.commandCalls(PutItemCommand)[0].args[0].input;
    expect(input.TableName).toBe('DonationsTable');
    expect(unmarshall(input.Item!)).toEqual({
      PK: 'USER#u-123',
      SK: 'DONATION#2026-12-22T18:00:00.000Z#d-1',
      ...donation,
    });
  });

  it('counts a user\'s donations with a consistent read', async () => {
    ddbMock.on(QueryCommand).resolves({ Count: 2 });

    const count = await repo.countDonations('u-123');

    const input = ddbMock.commandCalls(QueryCommand)[0].args[0].input;
    expect(count).toBe(2);
    expect(input.Select).toBe('COUNT');
    expect(input.ConsistentRead).toBe(true);
  });

  it('returns 0 when DynamoDB returns no count', async () => {
    ddbMock.on(QueryCommand).resolves({});
    expect(await repo.countDonations('u-123')).toBe(0);
  });
});
