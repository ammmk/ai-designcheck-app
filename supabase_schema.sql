-- Create the corrections table
create table public.corrections (
  id uuid default gen_random_uuid() primary key,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  creator_name text not null,
  role text not null, -- 'デザイナー' or 'アソシエイト'
  purpose text,
  product_url text,
  article_url text,
  original_material_url text,
  uploaded_image_url text, -- URL if stored in storage, or base64 (not recommended for large data)
  -- Note: Storing base64 images in DB is bad practice. Ideally we use Supabase Storage.
  -- For now, we might skip storing the image itself if it's too large, or just store the text data.
  -- Let's assume we just store the analysis result for now.
  result jsonb not null
);

-- Set up Row Level Security (RLS)
-- For this internal tool, we might want to allow public read/write if we don't have auth implemented yet.
-- Ideally, we should enable RLS and use policies.
alter table public.corrections enable row level security;

-- Allow anonymous access (since we don't have user auth login yet)
-- WARNING: This allows anyone with the anon key to read/write. 
-- Since this is an internal tool with a secret URL, it might be acceptable for MVP.
create policy "Enable read access for all users"
on public.corrections for select
to anon
using (true);

create policy "Enable insert access for all users"
on public.corrections for insert
to anon
with check (true);
