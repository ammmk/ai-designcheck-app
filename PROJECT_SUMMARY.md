# 記事LP・バナー添削AI - プロジェクトサマリー

## 📋 プロジェクト概要

**プロジェクト名**: 記事LP・バナー添削AI  
**開発期間**: 2025年11月  
**目的**: Web広告素材（記事LP・バナー）のデザイン品質を、AIが自動的に評価・添削し、具体的な改善提案を行うWebアプリケーション

---

## 🎯 要件定義

### 機能要件

#### 1. 素材添削機能（コア機能）
- **画像・動画アップロード**
  - ドラッグ&ドロップ対応
  - 対応形式: JPG, PNG, GIF, MP4, MOV
  - 最大サイズ: 20MB
  - Gyazo等の外部URLからの取得にも対応

- **基本情報入力**
  - 作成者名・所属（デザイナー/営業）
  - 素材の目的
  - 商材LP URL
  - 記事URL
  - 元素材URL（Before/After比較用）

- **AI分析・評価**
  - 6つの評価軸で10点満点採点
    1. 視線誘導（Z型/F型パターン）
    2. 情報階層・優先順位
    3. CTAの配置・視認性
    4. 余白・スペース
    5. 商材との整合性
    6. トーン&マナー
  - 総合評価（S/A/B/C/D）
  - 判定（このまま使用OK / 要修正）
  - 具体的な改善提案（優先度付き）

#### 2. 履歴管理機能
- **添削履歴の保存**
  - 全ての添削結果を自動保存
  - 作成者・所属でフィルタリング
  - 日付でソート

- **詳細表示**
  - 添削対象画像/動画の表示
  - 元素材（Before）の表示
  - 評価結果の詳細表示
  - バージョン履歴の表示

- **バッチ操作**
  - 複数選択による一括削除
  - 選択モードの切り替え

#### 3. 再添削機能
- **データ引き継ぎ**
  - 過去の添削から情報を引き継ぎ
  - 作成者名、目的、URL等を自動入力
  - 親子関係の記録（parent_id）
  - バージョン番号の自動採番

- **再添削モード表示**
  - 青いバナーで視覚的に表示
  - ワンクリックで通常モードに戻る

#### 4. デザイン相談チャット機能（v2.0）
- **AIとの対話**
  - 添削結果を元にした具体的な改善方法の相談
  - 簡潔な回答（3〜5行以内）
  - 改行対応で読みやすい表示
  - リアルタイムチャット形式

- **コンテキスト理解**
  - 添削結果（スコア・判定・コメント）を自動的に把握
  - ユーザーの質問に応じて適切なアドバイス
  - 「修正不要」の判断も可能

#### 5. Before/After比較機能
- **元素材との比較**
  - 元素材URLを入力
  - AIが改善点を比較評価
  - 改善された点と更なる改善点を提示

#### 5. ダッシュボード機能
- **統計情報の表示**
  - 総添削数
  - 平均スコア
  - 評価分布（S/A/B/C/D）

- **よくある指摘TOP10**
  - 12カテゴリに自動分類
  - カテゴリに該当しない場合は具体的な指摘内容を表示
  - 出現回数でランキング

- **高評価素材の共通点**
  - A/S評価素材の平均スコア
  - 各評価軸の傾向分析

### 非機能要件

#### 1. パフォーマンス
- AI分析: 10秒以内
- ページ読み込み: 3秒以内
- 画像アップロード: 20MB以内

#### 2. セキュリティ
- Supabase RLS（Row Level Security）によるデータ保護
- 環境変数による機密情報管理
- CORS設定による不正アクセス防止

#### 3. ユーザビリティ
- レスポンシブデザイン（PC/タブレット/スマホ対応）
- 直感的なUI/UX
- リアルタイムフィードバック（ローディング表示）
- エラーメッセージの明確化

#### 4. 拡張性
- バージョン管理システム（Git/GitHub）
- モジュール化されたコード構造
- データベーススキーマの柔軟性

---

## 🛠️ 使用技術スタック

### フロントエンド
- **Next.js 16.0.3** (App Router)
  - React Server Components
  - File-based routing
  - Suspense for data fetching
- **React 19**
  - Hooks (useState, useEffect, useRef)
  - Client Components
- **Tailwind CSS**
  - Utility-first CSS
  - Responsive design
  - Custom styling
- **Lucide React**
  - アイコンライブラリ

### バックエンド
- **Next.js API Routes**
  - サーバーサイドAPI
  - `/api/analyze` エンドポイント（添削機能）
  - `/api/chat` エンドポイント（相談チャット機能）
- **Supabase**
  - PostgreSQL データベース
  - Supabase Storage（画像/動画保存）
  - Row Level Security (RLS)
  - Real-time subscriptions（未使用だが利用可能）

### AI・機械学習
- **Google Gemini API**
  - `gemini-3-pro-preview` モデル（添削・チャット共通）
  - Vision API（画像/動画分析）
  - JSON mode（構造化出力）
  - Temperature 0（一貫性のある評価）
  - Chat Session（会話履歴管理）

### その他のライブラリ
- **Cheerio** - HTMLスクレイピング
- **clsx** - 条件付きクラス名

### 開発・デプロイ
- **Vercel**
  - 自動デプロイ（GitHub連携）
  - Edge Functions
  - 環境変数管理
- **Git/GitHub**
  - バージョン管理
  - CI/CD（Vercel自動デプロイ）

---

## 📚 習得したスキル・技術

### 1. フルスタック開発
- ✅ Next.js App Routerの理解と実装
- ✅ React Server Components vs Client Components
- ✅ API Routesの設計と実装
- ✅ ファイルベースルーティング

### 2. データベース設計・管理
- ✅ PostgreSQL（Supabase）のテーブル設計
- ✅ マイグレーションファイルの作成
- ✅ Row Level Security (RLS) ポリシーの設定
- ✅ インデックスの作成と最適化
- ✅ 外部キー制約（parent_id）

### 3. ストレージ管理
- ✅ Supabase Storageの設定
- ✅ バケットとポリシーの作成
- ✅ ファイルアップロード処理
- ✅ Public URLの生成と管理
- ✅ ファイル名のサニタイズ（特殊文字対応）

### 4. AI統合
- ✅ Google Gemini APIの利用
- ✅ Vision APIによる画像/動画分析
- ✅ プロンプトエンジニアリング
- ✅ JSON modeによる構造化出力
- ✅ エラーハンドリングとリトライ処理

### 5. UI/UX設計
- ✅ レスポンシブデザイン
- ✅ Tailwind CSSによるスタイリング
- ✅ ローディング状態の管理
- ✅ エラー表示とユーザーフィードバック
- ✅ アクセシビリティ対応

### 6. 状態管理
- ✅ React Hooksの活用
- ✅ URL Search Paramsによるデータ受け渡し
- ✅ ローカルステートとサーバーステートの分離

### 7. デプロイ・運用
- ✅ Vercelへのデプロイ
- ✅ 環境変数の管理
- ✅ 自動デプロイ（CI/CD）
- ✅ ビルドエラーのデバッグ

### 8. エラーハンドリング・デバッグ
- ✅ Try-catchによるエラー処理
- ✅ コンソールログの活用
- ✅ 型チェックとバリデーション
- ✅ ブラウザDevToolsの活用

### 9. データ処理
- ✅ ファイル読み込み（FileReader API）
- ✅ Base64エンコーディング
- ✅ 動画フレーム抽出
- ✅ URLスクレイピング（Cheerio）

### 10. Git/GitHub
- ✅ コミットメッセージの書き方
- ✅ ブランチ管理（main）
- ✅ プッシュとプル
- ✅ リモートリポジトリとの連携

---

## 🏗️ アーキテクチャ

### システム構成図

```
┌─────────────────────────────────────────────────────────────┐
│                         ユーザー                              │
└────────────────────────┬────────────────────────────────────┘
                         │
                         ▼
┌─────────────────────────────────────────────────────────────┐
│                    Vercel (Next.js)                          │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐      │
│  │   Pages      │  │  API Routes  │  │  Components  │      │
│  │  /           │  │  /api/analyze│  │  Header      │      │
│  │  /history    │  └──────┬───────┘  │  UploadArea  │      │
│  │  /dashboard  │         │          │  ResultDisplay│      │
│  └──────────────┘         │          └──────────────┘      │
└────────────────────────────┼────────────────────────────────┘
                             │
                ┌────────────┴────────────┐
                ▼                         ▼
┌───────────────────────────┐  ┌──────────────────────────┐
│   Google Gemini API       │  │      Supabase            │
│  ┌─────────────────────┐  │  │  ┌────────────────────┐ │
│  │ gemini-3-pro-preview│  │  │  │  PostgreSQL        │ │
│  │ Vision API          │  │  │  │  - corrections     │ │
│  │ JSON mode           │  │  │  │  - RLS policies    │ │
│  └─────────────────────┘  │  │  └────────────────────┘ │
└───────────────────────────┘  │  ┌────────────────────┐ │
                               │  │  Storage           │ │
                               │  │  - correction-     │ │
                               │  │    images bucket   │ │
                               │  └────────────────────┘ │
                               └──────────────────────────┘
```

### データフロー

#### 1. 添削フロー
```
ユーザー → ファイルアップロード
    ↓
Supabase Storage → Public URL取得
    ↓
Next.js API Route (/api/analyze)
    ↓
Google Gemini API → AI分析
    ↓
Supabase DB → 結果保存
    ↓
ユーザーに結果表示
```

#### 2. 再添削フロー
```
履歴詳細ページ → 「再添削」ボタン
    ↓
URL Params → データ引き継ぎ
    ↓
添削ページ → フォーム自動入力
    ↓
parent_id設定 → バージョン管理
```

---

## 📊 データベーススキーマ

### corrections テーブル

| カラム名 | 型 | 説明 |
|---------|-----|------|
| id | uuid | 主キー |
| created_at | timestamp | 作成日時 |
| creator_name | text | 作成者名 |
| role | text | 所属（デザイナー/営業） |
| purpose | text | 素材の目的 |
| product_url | text | 商材LP URL |
| article_url | text | 記事URL |
| target_image_url | text | 添削対象画像URL |
| original_material_url | text | 元素材URL（Before） |
| parent_id | uuid | 親添削ID（再添削用） |
| version | integer | バージョン番号 |
| result | jsonb | 分析結果（JSON） |

### インデックス
- `idx_corrections_parent_id` - parent_idの検索高速化

### RLSポリシー
- Public Access - 全ユーザーが読み取り可能
- Authenticated users can insert - 認証ユーザーが挿入可能

---

## 🎨 主要機能の実装詳細

### 1. ファイルアップロード

**技術的な課題と解決策:**

| 課題 | 解決策 |
|------|--------|
| 日本語ファイル名 | ファイル名のサニタイズ（特殊文字を`_`に置換） |
| 大容量ファイル | 20MB制限、Supabase Storageに保存 |
| data URLのサイズ制限 | Supabase Storageを使用してPublic URLを保存 |
| 動画ファイル対応 | 拡張子判定で`<video>`タグを使用 |

**実装コード例:**
```javascript
// ファイル名のサニタイズ
const fileExtension = file.name.split('.').pop();
const sanitizedName = file.name
    .replace(/\.[^/.]+$/, '')
    .replace(/[^a-zA-Z0-9-_]/g, '_')
    .substring(0, 50);
const fileName = `${Date.now()}-${sanitizedName}.${fileExtension}`;

// Supabase Storageにアップロード
const { data, error } = await supabase.storage
    .from('correction-images')
    .upload(fileName, file);

// Public URL取得
const { data: { publicUrl } } = supabase.storage
    .from('correction-images')
    .getPublicUrl(fileName);
```

### 2. AI分析

**プロンプト設計:**
- 日本のWeb広告市場に特化
- 6つの評価軸で客観的に採点
- JSON modeで構造化出力
- Temperature 0で一貫性のある評価

**エラーハンドリング:**
- 型チェック（文字列 vs オブジェクト）
- JSON パースエラーの処理
- APIエラーのリトライ
- ユーザーへの明確なエラーメッセージ

### 3. バージョン管理

**実装方法:**
- `parent_id`: 親添削のIDを保存
- `version`: バージョン番号を自動採番
- 再添削時にURL Paramsでデータ引き継ぎ
- 履歴詳細ページでバージョン履歴を表示

### 4. ダッシュボード

**カテゴリ分類アルゴリズム:**
```javascript
const categoryMap = {
    'CTAの配置・視認性': ['CTA', 'ボタン', 'クリック'],
    '視線誘導・導線': ['視線', '目線', 'フロー'],
    // ... 12カテゴリ
};

// キーワードマッチング
for (const [category, keywords] of Object.entries(categoryMap)) {
    if (keywords.some(keyword => title.includes(keyword))) {
        categorizedIssues[category]++;
        matched = true;
        break;
    }
}

// カテゴリに該当しない場合は元のタイトルを使用
if (!matched) {
    const shortTitle = title.substring(0, 30);
    categorizedIssues[shortTitle]++;
}
```

---

## 🐛 主要なバグ修正履歴

### 1. 画像アップロード関連
- **問題**: `e.match is not a function`
- **原因**: 文字列メソッドを非文字列に対して呼び出し
- **解決**: 型チェックを追加

### 2. Gyazo URL対応
- **問題**: `text/html` のMIME typeエラー
- **原因**: Gyazo URLがHTMLページを返す
- **解決**: `/raw` を自動追加

### 3. ファイル名の特殊文字
- **問題**: `Invalid key` エラー
- **原因**: 日本語や特殊文字がSupabase Storageで非対応
- **解決**: ファイル名のサニタイズ

### 4. 再添削データの引き継ぎ
- **問題**: URL Paramsが引き継がれない
- **原因**: キャメルケース vs スネークケースの不一致
- **解決**: 統一したキー名を使用

### 5. UI崩れ
- **問題**: 1列レイアウトになる
- **原因**: グリッドレイアウトの設定ミス
- **解決**: `grid-cols-1 lg:grid-cols-2` を適用

---

## 📈 今後の拡張案

### 短期的な改善
1. **ユーザー認証**
   - Supabase Authの導入
   - ユーザーごとの履歴管理

2. **エクスポート機能**
   - PDF出力
   - CSV出力

3. **検索機能**
   - キーワード検索
   - 日付範囲指定

### 中長期的な拡張
1. **チーム機能**
   - チーム内での共有
   - コメント機能

2. **A/Bテスト支援**
   - 複数素材の比較
   - 勝率予測

3. **学習機能**
   - ユーザーフィードバックの収集
   - AIモデルのファインチューニング

4. **テンプレート機能**
   - 高評価素材のテンプレート化
   - ワンクリック生成

---

## 🎓 学びと気づき

### 技術的な学び
1. **Next.js App Router**
   - Server ComponentsとClient Componentsの使い分け
   - Suspenseによるローディング管理
   - File-based routingの利便性

2. **Supabase**
   - PostgreSQLの柔軟性
   - RLSによるセキュリティ
   - Storageの簡単な統合

3. **AI統合**
   - プロンプトエンジニアリングの重要性
   - JSON modeによる構造化出力の便利さ
   - エラーハンドリングの必要性

### 開発プロセスの学び
1. **段階的な実装**
   - MVP（最小限の機能）から始める
   - 機能を一つずつ追加
   - テストとデバッグを繰り返す

2. **エラーハンドリング**
   - ユーザーへの明確なフィードバック
   - コンソールログの活用
   - 型チェックの重要性

3. **UI/UX**
   - ローディング状態の表示
   - エラーメッセージの明確化
   - レスポンシブデザインの重要性

---

## 📝 まとめ

このプロジェクトを通じて、**フルスタックWebアプリケーション開発の全工程**を経験しました。

### 達成したこと
✅ Next.js + Supabase + Vercelによるモダンな開発環境の構築  
✅ Google Gemini APIを使ったAI機能の統合  
✅ データベース設計とマイグレーション  
✅ ファイルアップロードとストレージ管理  
✅ レスポンシブなUI/UXの実装  
✅ バージョン管理とCI/CDの実践  
✅ エラーハンドリングとデバッグ  
✅ **AIチャット機能の実装（v2.0）**  
✅ **プロンプトエンジニアリングによる簡潔な回答生成**  

### 習得した技術
- **フロントエンド**: Next.js, React, Tailwind CSS
- **バックエンド**: Next.js API Routes, Supabase
- **AI**: Google Gemini API, Vision API, Chat Session
- **インフラ**: Vercel, Supabase Storage
- **開発ツール**: Git, GitHub, VS Code

### コスト分析
- **添削100回**: 約$5.00（約750円）
- **チャット100往復**: 約$2.20（約330円）
- **合計**: 月1,000円以下で運用可能

このアプリは、**実務で使える実践的なスキル**を多数習得できる素晴らしい学習プロジェクトとなりました！

---

**プロジェクトリポジトリ**: https://github.com/kohiruma/article-lp-correction-app  
**デプロイURL**: [Vercel URL]

**作成日**: 2025年11月  
**最終更新**: 2025年11月25日  
**バージョン**: v2.0（チャット機能付き）

