# Supabase セットアップ手順

添削履歴を保存するために、Supabase（データベース）のセットアップを行います。
所要時間は約5分です。

## 1. Supabaseプロジェクトの作成

1. [Supabase](https://supabase.com) にアクセスし、「Start your project」をクリックします。
2. GitHubアカウントでログインします。
3. 「New Project」をクリックします。
4. 以下の情報を入力してプロジェクトを作成します：
   - **Name**: `article-lp-correction`（または任意の名前）
   - **Database Password**: 強力なパスワードを生成して保存してください
   - **Region**: `Tokyo (Northeast Asia)` を選択
   - **Pricing Plan**: Free ($0/month)

## 2. テーブルの作成

プロジェクトが作成されたら（数分かかります）、SQLエディタを使ってテーブルを作成します。

1. 左側のメニューから **SQL Editor** アイコン（📝のようなアイコン）をクリックします。
2. 「New query」をクリックします。
3. 以下のSQLコードをコピーして貼り付けます：

```sql
-- 添削履歴テーブルの作成
create table public.corrections (
  id uuid default gen_random_uuid() primary key,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  creator_name text not null,
  role text not null, -- 'デザイナー' or 'アソシエイト'
  purpose text,
  product_url text,
  article_url text,
  original_material_url text,
  uploaded_image_url text,
  result jsonb not null
);

-- Row Level Security (RLS) の有効化
alter table public.corrections enable row level security;

-- 全ユーザーに読み書き権限を付与（社内ツールのため簡易設定）
create policy "Enable read access for all users"
on public.corrections for select
to anon
using (true);

create policy "Enable insert access for all users"
on public.corrections for insert
to anon
with check (true);
```

4. 右下の **Run** ボタンをクリックして実行します。
   - "Success" と表示されればOKです。

## 3. 環境変数の取得と設定

1. 左下の **Project Settings**（歯車アイコン）をクリックします。
2. **API** を選択します。
3. **Project URL** と **Project API keys** (anon / public) を確認します。

### ローカル環境の設定

1. VSCodeで `.env.local` ファイルを開きます。
2. 以下の行を追加（または更新）し、取得した値を貼り付けます：

```
NEXT_PUBLIC_SUPABASE_URL=あなたのProject URL
NEXT_PUBLIC_SUPABASE_ANON_KEY=あなたのanon public key
```

3. ファイルを保存します。
4. ターミナルで開発サーバーを再起動します（`Ctrl+C` で停止し、`npm run dev` で起動）。

---

## 4. 動作確認

1. アプリ（http://localhost:3000）を開きます。
2. 適当な画像と情報を入力して「添削を実行」をクリックします。
3. 成功すると、コンソールに "Correction saved to database" と表示されます。
4. Supabaseの **Table Editor** で `corrections` テーブルを確認すると、データが追加されているはずです。

準備ができたら教えてください！履歴ページの作成に進みます。
