import { DynamoDBClient, PutItemCommand, QueryCommand } from '@aws-sdk/client-dynamodb';
import { marshall } from '@aws-sdk/util-dynamodb';
import { Donation } from '../services/donationService';

export const createDonationRepository = (client: DynamoDBClient, tableName: string) => ({
  async saveDonation(donation: Donation): Promise<void> {
    await client.send(new PutItemCommand({
      TableName: tableName,
      Item: marshall({
        PK: `USER#${donation.userId}`,
        SK: `DONATION#${donation.createdAt}#${donation.donationId}`,
        ...donation,
      }),
    }));
  },

  async countDonations(userId: string): Promise<number> {
    const result = await client.send(new QueryCommand({
      TableName: tableName,
      KeyConditionExpression: 'PK = :pk AND begins_with(SK, :prefix)',
      ExpressionAttributeValues: marshall({ ':pk': `USER#${userId}`, ':prefix': 'DONATION#' }),
      Select: 'COUNT',
      ConsistentRead: true,
    }));
    return result.Count ?? 0;
  },
});
