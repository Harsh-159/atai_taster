-- profiles
create table profiles (
  id uuid references auth.users primary key,
  username text unique not null,
  student_id text unique not null,
  created_at timestamptz default now()
);

-- scores
create table scores (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references profiles(id) on delete cascade,
  competition text not null check (competition in ('titanic', 'mushroom', 'heart')),
  score numeric(5,2) not null,
  submitted_at timestamptz default now(),
  unique(user_id, competition) -- one best score per user per competition
);

-- leaderboard view (average across all three, only rank users with all 3 submitted)
create or replace view leaderboard as
select
  p.username,
  p.student_id,
  max(case when s.competition = 'titanic'  then s.score end) as titanic,
  max(case when s.competition = 'mushroom' then s.score end) as mushroom,
  max(case when s.competition = 'heart'    then s.score end) as heart,
  round(avg(s.score), 2) as average
from profiles p
join scores s on s.user_id = p.id
group by p.id, p.username, p.student_id
order by average desc;

-- Enable Row Level Security (RLS)
alter table profiles enable row level security;
alter table scores enable row level security;

-- Profiles policies
create policy "Users can view own profile" on profiles
  for select using (auth.uid() = id);

create policy "Users can update own profile" on profiles
  for update using (auth.uid() = id);

create policy "Users can insert own profile" on profiles
  for insert with check (auth.uid() = id);

-- Scores policies
create policy "Users can view own scores" on scores
  for select using (auth.uid() = user_id);

create policy "Users can insert own scores" on scores
  for insert with check (auth.uid() = user_id);

create policy "Users can update own scores" on scores
  for update using (auth.uid() = user_id);

-- Explicitly allow authenticated users to read the leaderboard view
grant select on leaderboard to authenticated;
