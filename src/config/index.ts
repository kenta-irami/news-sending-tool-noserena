import { Config } from '../types';

export const config: Config = {
  sources: [
    {
      name: 'TechCrunch',
      url: 'https://techcrunch.com/feed/',
      type: 'rss',
      enabled: true
    },
    {
      name: 'The Verge',
      url: 'https://www.theverge.com/rss/index.xml',
      type: 'rss',
      enabled: true
    },
    {
      name: 'Ars Technica',
      url: 'https://feeds.arstechnica.com/arstechnica/index',
      type: 'rss',
      enabled: true
    },
    {
      name: 'Wired',
      url: 'https://www.wired.com/feed/rss',
      type: 'rss',
      enabled: true
    }
  ],
  translation: {
    apiKey: process.env.GOOGLE_TRANSLATE_API_KEY || '',
    targetLanguage: 'ja'
  },
  slack: {
    token: process.env.SLACK_BOT_TOKEN || '',
    channel: process.env.SLACK_CHANNEL || '#tech-news'
  },
  filters: {
    maxArticles: 8,
    minScore: 0.5,
    keywords: [
      'AI', 'Machine Learning', 'Web3', 'Blockchain', 'Cloud Computing',
      'DevOps', 'JavaScript', 'Python', 'React', 'Node.js', 'Docker',
      'Kubernetes', 'AWS', 'Google Cloud', 'Azure', 'Startup', 'SaaS'
    ],
    excludeKeywords: [
      'advertisement', 'sponsored', 'promotion', 'deal', 'discount'
    ]
  },
  schedule: {
    timezone: 'Asia/Tokyo',
    hour: 8,
    minute: 0
  }
};