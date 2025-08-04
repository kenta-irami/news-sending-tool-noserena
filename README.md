# Tech News Delivery System

英語圏のテック系ニュース記事を自動取得し、重要度・トレンド分析により厳選した記事を日本語翻訳・要約してSlackチャンネルに1日1回配信するシステムです。

## 機能

- 📰 複数のテック系メディア（TechCrunch, The Verge, Ars Technica, Wired等）からRSS経由でニュース取得
- 🎯 重要度判定による記事の自動選別（5-10記事/日）
- 🌏 Google Translate APIによる日本語翻訳・要約（150字以内）
- 📱 Slackチャンネルへの自動配信（毎朝8:00）
- ⏰ cron形式でのスケジュール実行
- 🔄 エラーハンドリング・リトライ機能

## セットアップ

### 1. 依存関係のインストール

```bash
npm install
```

### 2. 環境変数の設定

`.env.example` を `.env` にコピーして設定を記入：

```bash
cp .env.example .env
```

必要な環境変数：
- `GOOGLE_TRANSLATE_API_KEY`: Google Translate APIキー
- `SLACK_BOT_TOKEN`: SlackボットのOAuthトークン
- `SLACK_CHANNEL`: 配信先チャンネル名（例: #tech-news）

### 3. Google Translate API の設定

1. [Google Cloud Console](https://console.cloud.google.com/) でプロジェクトを作成
2. Cloud Translation API を有効化
3. APIキーを作成して `.env` に設定

### 4. Slack Bot の設定

1. [Slack API](https://api.slack.com/apps) でアプリを作成
2. Bot Token Scopes に以下を追加：
   - `chat:write`
   - `chat:write.public`
3. Bot User OAuth Token を `.env` に設定
4. ボットをチャンネルに追加

## 使用方法

### ビルド

```bash
npm run build
```

### テスト実行

```bash
npm run test
```

### 1回だけ実行

```bash
npm run run-once
```

### スケジュール実行を開始

```bash
npm start
```

### 開発モード（TypeScript直接実行）

```bash
npm run dev
```

## プロジェクト構造

```
src/
├── types/           # TypeScript型定義
├── config/          # 設定ファイル
├── services/        # 各機能のサービスクラス
│   ├── newsCollector.ts    # ニュース取得
│   ├── articleFilter.ts    # 記事フィルタリング
│   ├── translator.ts       # 翻訳・要約
│   ├── slackNotifier.ts    # Slack配信
│   ├── scheduler.ts        # スケジューラー
│   └── newsProcessor.ts    # メイン処理
└── index.ts         # エントリーポイント
```

## 設定のカスタマイズ

`src/config/index.ts` で以下をカスタマイズ可能：

- ニュースソース（RSS URL）
- フィルタリング条件（キーワード、最大記事数）
- 配信時間
- 翻訳設定

## 運用要件

- Node.js 18.0.0以上
- 月額運用費: 約10,000円以内（API使用料込み）
- 稼働率: 99%以上を目標

## トラブルシューティング

### よくある問題

1. **Google Translate APIエラー**
   - APIキーが正しく設定されているか確認
   - APIが有効化されているか確認
   - 利用制限に達していないか確認

2. **Slack配信エラー**
   - ボットトークンが正しいか確認
   - ボットがチャンネルに追加されているか確認
   - チャンネル名が正しいか確認（#付きで指定）

3. **RSS取得エラー**
   - インターネット接続を確認
   - RSSフィードURLが有効か確認

## ライセンス

MIT License