import { WebClient } from '@slack/web-api';
import { NewsArticle, SlackMessage } from '../types';

export class SlackNotifier {
  private slack: WebClient;
  private channel: string;

  constructor(token: string, channel: string) {
    this.slack = new WebClient(token);
    this.channel = channel;
  }

  async sendDailyNews(articles: NewsArticle[]): Promise<void> {
    try {
      const message = this.formatDailyNewsMessage(articles);
      
      await this.slack.chat.postMessage({
        channel: this.channel,
        text: message.text,
        blocks: message.blocks
      });

      console.log(`Successfully sent ${articles.length} articles to ${this.channel}`);
    } catch (error) {
      console.error('Error sending to Slack:', error);
      throw error;
    }
  }

  private formatDailyNewsMessage(articles: NewsArticle[]): SlackMessage {
    const now = new Date();
    const dateStr = now.toLocaleDateString('ja-JP', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      weekday: 'long'
    });

    const headerText = `📰 *テックニュース Daily* - ${dateStr}`;
    
    const blocks: any[] = [
      {
        type: 'header',
        text: {
          type: 'plain_text',
          text: `テックニュース Daily - ${dateStr}`
        }
      },
      {
        type: 'divider'
      }
    ];

    articles.forEach((article, index) => {
      blocks.push(
        {
          type: 'section',
          text: {
            type: 'mrkdwn',
            text: `*${index + 1}. ${article.title}*\n📝 ${article.summary}\n🏷️ ${article.category} | 📊 スコア: ${(article.score * 100).toFixed(0)}%`
          },
          accessory: {
            type: 'button',
            text: {
              type: 'plain_text',
              text: '記事を読む'
            },
            url: article.url,
            action_id: `read_article_${article.id}`
          }
        }
      );

      if (index < articles.length - 1) {
        blocks.push({
          type: 'divider'
        });
      }
    });

    blocks.push(
      {
        type: 'context',
        elements: [
          {
            type: 'mrkdwn',
            text: `⏰ 配信時刻: ${now.toLocaleTimeString('ja-JP')} | 📊 総記事数: ${articles.length}件`
          }
        ]
      }
    );

    const fallbackText = `${headerText}\n\n${articles.map((article, i) => 
      `${i + 1}. ${article.title}\n${article.summary}\n${article.url}\n`
    ).join('\n')}`;

    return {
      channel: this.channel,
      text: fallbackText,
      blocks
    };
  }

  async testConnection(): Promise<boolean> {
    try {
      const result = await this.slack.auth.test();
      console.log('Slack connection test successful:', result.user);
      return true;
    } catch (error) {
      console.error('Slack connection test failed:', error);
      return false;
    }
  }
}