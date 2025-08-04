import Parser from 'rss-parser';
import { NewsArticle, NewsSource } from '../types';

export class NewsCollector {
  private parser: Parser;

  constructor() {
    this.parser = new Parser({
      customFields: {
        item: ['pubDate', 'description', 'content:encoded']
      }
    });
  }

  async collectFromSources(sources: NewsSource[]): Promise<NewsArticle[]> {
    const articles: NewsArticle[] = [];
    const yesterday = new Date(Date.now() - 24 * 60 * 60 * 1000);

    for (const source of sources.filter(s => s.enabled)) {
      try {
        const sourceArticles = await this.collectFromSource(source, yesterday);
        articles.push(...sourceArticles);
      } catch (error) {
        console.error(`Error collecting from ${source.name}:`, error);
      }
    }

    return articles;
  }

  private async collectFromSource(source: NewsSource, sinceDate: Date): Promise<NewsArticle[]> {
    if (source.type === 'rss') {
      return this.collectFromRSS(source, sinceDate);
    }
    
    throw new Error(`Unsupported source type: ${source.type}`);
  }

  private async collectFromRSS(source: NewsSource, sinceDate: Date): Promise<NewsArticle[]> {
    const feed = await this.parser.parseURL(source.url);
    const articles: NewsArticle[] = [];

    for (const item of feed.items) {
      const publishedAt = new Date(item.pubDate || item.isoDate || Date.now());
      
      if (publishedAt < sinceDate) continue;

      const article: NewsArticle = {
        id: this.generateId(item.link || '', publishedAt),
        title: item.title || '',
        originalTitle: item.title || '',
        url: item.link || '',
        summary: '',
        originalContent: item.contentSnippet || item.content || item.description || '',
        publishedAt,
        source: source.name,
        category: this.categorizeArticle(item.title || '', item.contentSnippet || ''),
        score: 0
      };

      articles.push(article);
    }

    return articles;
  }

  private generateId(url: string, date: Date): string {
    return `${url.split('/').pop()}-${date.getTime()}`;
  }

  private categorizeArticle(title: string, content: string): string {
    const text = `${title} ${content}`.toLowerCase();
    
    if (text.includes('ai') || text.includes('artificial intelligence') || text.includes('machine learning')) {
      return 'AI/ML';
    }
    if (text.includes('web3') || text.includes('blockchain') || text.includes('crypto')) {
      return 'Web3/Blockchain';
    }
    if (text.includes('cloud') || text.includes('aws') || text.includes('azure') || text.includes('gcp')) {
      return 'Cloud Computing';
    }
    if (text.includes('startup') || text.includes('funding') || text.includes('venture')) {
      return 'Startup';
    }
    if (text.includes('security') || text.includes('privacy') || text.includes('cybersecurity')) {
      return 'Security';
    }
    
    return 'General Tech';
  }
}