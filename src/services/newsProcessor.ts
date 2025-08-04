import { NewsCollector } from './newsCollector';
import { ArticleFilter } from './articleFilter';
import { Translator } from './translator';
import { SlackNotifier } from './slackNotifier';
import { NewsArticle } from '../types';
import { config } from '../config';

export class NewsProcessor {
  private collector: NewsCollector;
  private filter: ArticleFilter;
  private translator: Translator;
  private notifier: SlackNotifier;

  constructor() {
    this.collector = new NewsCollector();
    this.filter = new ArticleFilter();
    this.translator = new Translator(config.translation.apiKey);
    this.notifier = new SlackNotifier(config.slack.token, config.slack.channel);
  }

  async processAndSend(): Promise<void> {
    try {
      console.log('Step 1: Collecting news articles...');
      const rawArticles = await this.collector.collectFromSources(config.sources);
      console.log(`Collected ${rawArticles.length} articles`);

      if (rawArticles.length === 0) {
        console.log('No articles found. Skipping processing.');
        return;
      }

      console.log('Step 2: Filtering and ranking articles...');
      const filteredArticles = this.filter.filterAndRank(
        rawArticles,
        config.filters.keywords,
        config.filters.excludeKeywords,
        config.filters.maxArticles,
        config.filters.minScore
      );
      console.log(`Filtered to ${filteredArticles.length} high-quality articles`);

      if (filteredArticles.length === 0) {
        console.log('No articles passed filtering criteria. Skipping translation and delivery.');
        return;
      }

      console.log('Step 3: Translating articles...');
      const translatedArticles = await this.translator.translateMultipleArticles(filteredArticles);
      console.log(`Translated ${translatedArticles.length} articles`);

      console.log('Step 4: Sending to Slack...');
      await this.notifier.sendDailyNews(translatedArticles);
      console.log('News delivery completed successfully!');

    } catch (error) {
      console.error('Error in news processing pipeline:', error);
      await this.handleError(error);
      throw error;
    }
  }

  async testPipeline(): Promise<void> {
    console.log('Testing news processing pipeline...');
    
    try {
      console.log('Testing Slack connection...');
      const slackOk = await this.notifier.testConnection();
      if (!slackOk) {
        throw new Error('Slack connection test failed');
      }

      console.log('Testing news collection (limited)...');
      const testSources = config.sources.slice(0, 1);
      const testArticles = await this.collector.collectFromSources(testSources);
      console.log(`Test collection found ${testArticles.length} articles`);

      if (testArticles.length > 0) {
        console.log('Testing filtering...');
        const filtered = this.filter.filterAndRank(
          testArticles,
          config.filters.keywords,
          config.filters.excludeKeywords,
          2,
          0.1
        );
        console.log(`Test filtering resulted in ${filtered.length} articles`);

        if (filtered.length > 0) {
          console.log('Testing translation...');
          const translated = await this.translator.translateArticle(filtered[0]);
          console.log(`Test translation: "${translated.title}"`);
        }
      }

      console.log('Pipeline test completed successfully!');
    } catch (error) {
      console.error('Pipeline test failed:', error);
      throw error;
    }
  }

  private async handleError(error: any): Promise<void> {
    const errorMessage = `❌ *テックニュース配信エラー*\n\n` +
      `エラー内容: ${error.message}\n` +
      `発生時刻: ${new Date().toLocaleString('ja-JP')}\n\n` +
      `システム管理者に連絡してください。`;

    try {
      await this.notifier.sendDailyNews([{
        id: 'error-notification',
        title: 'システムエラーが発生しました',
        originalTitle: 'System Error Occurred',
        url: '#',
        summary: errorMessage,
        originalContent: error.stack || 'No stack trace available',
        publishedAt: new Date(),
        source: 'System',
        category: 'Error',
        score: 1.0
      }]);
    } catch (notificationError) {
      console.error('Failed to send error notification:', notificationError);
    }
  }
}