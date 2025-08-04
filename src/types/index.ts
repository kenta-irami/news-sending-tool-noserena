export interface NewsArticle {
  id: string;
  title: string;
  originalTitle: string;
  url: string;
  summary: string;
  originalContent: string;
  publishedAt: Date;
  source: string;
  category: string;
  score: number;
  engagementMetrics?: {
    shares?: number;
    comments?: number;
    likes?: number;
  };
}

export interface NewsSource {
  name: string;
  url: string;
  type: 'rss' | 'api';
  apiKey?: string;
  enabled: boolean;
}

export interface TranslationResult {
  translatedText: string;
  originalText: string;
  confidence: number;
}

export interface SlackMessage {
  channel: string;
  text: string;
  blocks?: any[];
}

export interface Config {
  sources: NewsSource[];
  translation: {
    apiKey: string;
    targetLanguage: string;
  };
  slack: {
    token: string;
    channel: string;
  };
  filters: {
    maxArticles: number;
    minScore: number;
    keywords: string[];
    excludeKeywords: string[];
  };
  schedule: {
    timezone: string;
    hour: number;
    minute: number;
  };
}