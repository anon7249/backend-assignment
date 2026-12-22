import { SNSClient, PublishCommand } from '@aws-sdk/client-sns';

export const createSnsNotifier = (client: SNSClient, topicArn: string) => ({
  async sendThankYou(userId: string): Promise<void> {
    await client.send(new PublishCommand({
      TopicArn: topicArn,
      Message: JSON.stringify({
        userId,
        message: 'Thank you for making 2 donations to Cancer Research UK!',
      }),
    }));
  },
});
