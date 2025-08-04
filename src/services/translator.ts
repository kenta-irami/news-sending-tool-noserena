import { Translate } from '@google-cloud/translate/build/src/v2';
import { NewsArticle, TranslationResult } from '../types';

export class Translator {
  private translateClient: Translate;

  constructor(apiKey: string) {
    this.translateClient = new Translate({
      key: apiKey
    });
  }

  async translateArticle(article: NewsArticle): Promise<NewsArticle> {
    try {
      const [translatedTitle] = await this.translateClient.translate(article.originalTitle, 'ja');
      const summary = await this.generateSummary(article.originalContent);
      
      return {
        ...article,
        title: translatedTitle,
        summary
      };
    } catch (error) {
      console.error(`Translation error for article ${article.id}:`, error);
      return {
        ...article,
        title: article.originalTitle,
        summary: this.extractFirstSentences(article.originalContent, 150)
      };
    }
  }

  async translateMultipleArticles(articles: NewsArticle[]): Promise<NewsArticle[]> {
    const translatedArticles: NewsArticle[] = [];
    
    for (const article of articles) {
      const translated = await this.translateArticle(article);
      translatedArticles.push(translated);
      
      await this.delay(100);
    }
    
    return translatedArticles;
  }

  private async generateSummary(content: string): Promise<string> {
    const cleanContent = this.cleanContent(content);
    const summary = this.extractFirstSentences(cleanContent, 300);
    
    try {
      const [translatedSummary] = await this.translateClient.translate(summary, 'ja');
      return this.truncateToCharLimit(translatedSummary, 150);
    } catch (error) {
      console.error('Summary translation error:', error);
      return this.truncateToCharLimit(summary, 150);
    }
  }

  private cleanContent(content: string): string {
    return content
      .replace(/<[^>]*>/g, '')
      .replace(/\s+/g, ' ')
      .trim();
  }

  private extractFirstSentences(text: string, maxLength: number): string {
    const sentences = text.split(/[.!?]+/).filter(s => s.trim().length > 0);
    let result = '';
    
    for (const sentence of sentences) {
      const trimmedSentence = sentence.trim();
      if ((result + trimmedSentence).length > maxLength) break;
      result += trimmedSentence + '. ';
    }
    
    return result.trim() || text.substring(0, maxLength) + '...';
  }

  private truncateToCharLimit(text: string, limit: number): string {
    if (text.length <= limit) return text;
    return text.substring(0, limit - 3) + '...';
  }

  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}