import { mockClient } from 'aws-sdk-client-mock';
import { SNSClient, PublishCommand } from '@aws-sdk/client-sns';
import { createSnsNotifier } from '../src/notifiers/snsNotifier';

const snsMock = mockClient(SNSClient);
const notifier = createSnsNotifier(new SNSClient({}), 'arn:aws:sns:eu-west-2:123456789012:ThankYouTopic');

beforeEach(() => snsMock.reset());

describe('snsNotifier', () => {
  it('publishes a thank-you message to the topic', async () => {
    snsMock.on(PublishCommand).resolves({ MessageId: 'm-1' });

    await notifier.sendThankYou('u-123');

    const input = snsMock.commandCalls(PublishCommand)[0].args[0].input;
    expect(input.TopicArn).toBe('arn:aws:sns:eu-west-2:123456789012:ThankYouTopic');
    expect(JSON.parse(input.Message!)).toEqual({
      userId: 'u-123',
      message: 'Thank you for making 2 donations to Cancer Research UK!',
    });
  });

  it('throws if SNS fails', async () => {
    snsMock.on(PublishCommand).rejects(new Error('SNS down'));
    await expect(notifier.sendThankYou('u-123')).rejects.toThrow('SNS down');
  });
});
