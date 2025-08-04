import { NewsArticle } from '../types';

export class ArticleFilter {
  filterAndRank(
    articles: NewsArticle[], 
    keywords: string[], 
    excludeKeywords: string[], 
    maxArticles: number,
    minScore: number
  ): NewsArticle[] {
    const scoredArticles = articles
      .map(article => ({
        ...article,
        score: this.calculateScore(article, keywords, excludeKeywords)
      }))
      .filter(article => article.score >= minScore)
      .sort((a, b) => b.score - a.score)
      .slice(0, maxArticles);

    return scoredArticles;
  }

  private calculateScore(article: NewsArticle, keywords: string[], excludeKeywords: string[]): number {
    let score = 0;
    const text = `${article.title} ${article.originalContent}`.toLowerCase();

    if (excludeKeywords.some(keyword => text.includes(keyword.toLowerCase()))) {
      return 0;
    }

    keywords.forEach(keyword => {
      const keywordLower = keyword.toLowerCase();
      if (text.includes(keywordLower)) {
        score += 0.3;
        
        if (article.title.toLowerCase().includes(keywordLower)) {
          score += 0.5;
        }
      }
    });

    score += this.calculateContentQualityScore(article);
    score += this.calculateRecencyScore(article);
    score += this.calculateEngagementScore(article);

    return Math.min(score, 1.0);
  }

  private calculateContentQualityScore(article: NewsArticle): number {
    const contentLength = article.originalContent.length;
    
    if (contentLength < 100) return 0.1;
    if (contentLength < 300) return 0.2;
    if (contentLength < 600) return 0.3;
    return 0.4;
  }

  private calculateRecencyScore(article: NewsArticle): number {
    const hoursAgo = (Date.now() - article.publishedAt.getTime()) / (1000 * 60 * 60);
    
    if (hoursAgo <= 6) return 0.3;
    if (hoursAgo <= 12) return 0.2;
    if (hoursAgo <= 18) return 0.1;
    return 0.05;
  }

  private calculateEngagementScore(article: NewsArticle): number {
    if (!article.engagementMetrics) return 0;
    
    const { shares = 0, comments = 0, likes = 0 } = article.engagementMetrics;
    const totalEngagement = shares * 3 + comments * 2 + likes;
    
    if (totalEngagement > 1000) return 0.3;
    if (totalEngagement > 500) return 0.2;
    if (totalEngagement > 100) return 0.1;
    return 0.05;
  }
}