# 記事LP素材添削アプリ

AI（Gemini 3 Pro）を活用した、記事LP・バナー素材の自動添削ツールです。デザインの6つの評価軸で厳しくチェックし、具体的な改善提案を提供します。

## 🎯 主要機能

### 1. AI添削機能
- **画像・動画対応**: JPG, PNG, GIF, MP4, MOV, Gyazo URL
- **6項目評価**: 視線誘導、情報階層、CTA配置、余白・バランス、商材整合性、記事トンマナ
- **総合判定**: S/A/B/C/D（S判定: 95点以上 & 全項目9点以上）
- **Before/After比較**: 再添削で改善点を明確に評価

### 2. AIデザイン相談
- 添削結果をもとに、具体的な改善方法をチャット形式で質問可能
- 1枚の画像素材に特化した的確なアドバイス

### 3. 履歴管理
- デザイナー/アソシエイト別の履歴表示
- バージョン管理（A → B → C → ...と無制限に追跡）
- 完全な双方向ナビゲーション

### 4. メモ・フィードバック
- 各素材にメモを追加可能
- AIによる自動カテゴリ分類
- タブ切り替えで見やすく整理

### 5. ガイドライン
- よくある指摘TOP10の自動集計
- A/S判定素材の共通点分析
- ベストプラクティス事例のランダム表示

### 6. モバイル対応
- ハンバーガーメニューでスマホからも履歴閲覧可能
- レスポンシブデザイン

### 7. 使い方ガイド
- ヘッダーの「?」ボタンから詳しい使い方を確認
- 評価基準（S〜D判定）の説明
- 使用可能ライン（B判定75点以上）の明記

## 💰 コスト

### Gemini API料金（有料プラン）
- **添削1回**: 約3.5円
- **AIチャット1回**: 約1.5円
- **添削1回 + チャット3回**: 約8円

### 無料枠
- **1,500リクエスト/日**
- **150万tokens/日**
- 通常利用なら無料枠内で十分

## 🛠️ 技術スタック

- **フレームワーク**: Next.js 15 (App Router)
- **スタイリング**: Tailwind CSS v4
- **データベース**: Supabase (PostgreSQL)
- **AI**: Google Gemini 3 Pro Preview
- **デプロイ**: Vercel
- **アイコン**: Lucide React

## 🚀 セットアップ

### 1. 環境変数の設定

`.env.local`ファイルを作成：

```bash
GEMINI_API_KEY=your_gemini_api_key
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

### 2. 依存関係のインストール

```bash
npm install
```

### 3. Supabaseのセットアップ

`supabase_schema.sql`と各マイグレーションファイルを実行：

```bash
# 基本スキーマ
supabase_schema.sql

# マイグレーション
supabase_migration_add_target_image_url.sql
supabase_migration_add_version_management.sql
supabase_migration_add_notes.sql
supabase_migration_add_delete_policy.sql
supabase_migration_create_storage_bucket.sql
supabase_migration_update_storage_policies.sql
```

### 4. 開発サーバーの起動

```bash
npm run dev
```

http://localhost:3000 でアプリが起動します。

## 📖 使い方

1. **素材をアップロード**: 画像/動画をドラッグ&ドロップ
2. **基本情報を入力**: 作成者名、所属、目的など
3. **添削を開始**: AIが6項目で評価
4. **結果を確認**: スコア、良い点、修正ポイントを確認
5. **AIに相談**: 具体的な改善方法をチャットで質問
6. **履歴から再添削**: Before/After比較で改善を確認

## 📊 評価基準

| 判定 | スコア | 説明 | 使用可否 |
|------|--------|------|----------|
| S | 95点以上 & 全項目9点以上 | 完璧に近い | ✅ |
| A | 85-94点 | 非常に優秀 | ✅ |
| B | 75-84点 | 良好 | ✅ |
| C | 65-74点 | 要修正 | ❌ |
| D | 64点以下 | 大幅修正必要 | ❌ |

**B判定（75点）以上で実案件に使用可能**

## 🎨 デザインコンセプト

「Soft, Minimal, and Friendly」をテーマに、使いやすさと視覚的な美しさを両立。

## 📝 ライセンス

MIT License

## 🤝 貢献

プルリクエスト歓迎！

## 📧 お問い合わせ

問題や質問がある場合は、Issueを作成してください。
