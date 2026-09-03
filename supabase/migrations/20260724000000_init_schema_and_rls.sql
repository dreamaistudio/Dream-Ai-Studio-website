-- Task 2: Database Schema Creation

-- Services offered by the studio
create table services (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text,
  price_note text,
  image_url text,
  order_index integer default 0,
  created_at timestamptz default now()
);

-- Songs, videos, and apps shown in the "Creations" section
create table creations (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  category text not null check (category in ('song','video','app')),
  media_url text not null,
  thumbnail_url text,
  description text,
  created_at timestamptz default now()
);

-- Ads, reels, and photos — one shared table, distinguished by "type"
create table posts (
  id uuid primary key default gen_random_uuid(),
  type text not null check (type in ('ad','reel','photo')),
  title text,
  caption text,
  media_url text not null,
  created_at timestamptz default now()
);

-- Likes on posts
create table likes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  post_id uuid references posts(id) on delete cascade not null,
  created_at timestamptz default now(),
  unique(user_id, post_id)
);

-- Comments on posts
create table comments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  post_id uuid references posts(id) on delete cascade not null,
  text text not null,
  is_hidden boolean default false,
  created_at timestamptz default now()
);

-- User reports on posts or comments (for moderation)
create table reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid references auth.users(id) on delete cascade not null,
  target_type text not null check (target_type in ('post','comment')),
  target_id uuid not null,
  reason text,
  status text default 'pending' check (status in ('pending','reviewed','dismissed')),
  created_at timestamptz default now()
);

-- ==========================================
-- Task 3: Row Level Security (RLS) Policies
-- ==========================================

-- 1. Services: Public read, no client writes
alter table services enable row level security;

create policy "Allow public read access to services"
  on services for select
  to public
  using (true);

-- 2. Creations: Public read, no client writes
alter table creations enable row level security;

create policy "Allow public read access to creations"
  on creations for select
  to public
  using (true);

-- 3. Posts: Public read, no client writes
alter table posts enable row level security;

create policy "Allow public read access to posts"
  on posts for select
  to public
  using (true);

-- 4. Likes: Public read, authenticated users can insert/delete their own likes
alter table likes enable row level security;

create policy "Allow public read access to likes"
  on likes for select
  to public
  using (true);

create policy "Allow authenticated users to insert their own like"
  on likes for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

create policy "Allow authenticated users to delete their own like"
  on likes for delete
  to authenticated
  using ((select auth.uid()) = user_id);

-- 5. Comments: Public read non-hidden comments, authenticated users insert/delete their own comments
alter table comments enable row level security;

create policy "Allow public read access to non-hidden comments"
  on comments for select
  to public
  using (is_hidden = false);

create policy "Allow authenticated users to insert their own comment"
  on comments for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

create policy "Allow authenticated users to delete their own comment"
  on comments for delete
  to authenticated
  using ((select auth.uid()) = user_id);

-- 6. Reports: Authenticated users can insert their own reports; no client read access
alter table reports enable row level security;

create policy "Allow authenticated users to insert their own report"
  on reports for insert
  to authenticated
  with check ((select auth.uid()) = reporter_id);
