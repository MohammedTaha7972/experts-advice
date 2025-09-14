-- Enable necessary extensions
create extension if not exists "uuid-ossp";

-- Create custom types
create type user_role as enum ('user', 'expert');
create type booking_status as enum ('pending', 'confirmed', 'completed', 'cancelled');

-- Users table (extends Supabase auth.users)
create table public.users (
  id uuid references auth.users on delete cascade primary key,
  email text unique not null,
  name text not null,
  role user_role not null default 'user',
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Experts table
create table public.experts (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references public.users(id) on delete cascade not null,
  domain text not null,
  bio text not null,
  hourly_rate numeric(10,2) not null default 0,
  availability text not null default 'Available weekdays 9AM-5PM',
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null,
  unique(user_id)
);

-- Bookings table
create table public.bookings (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references public.users(id) on delete cascade not null,
  expert_id uuid references public.experts(id) on delete cascade not null,
  status booking_status not null default 'pending',
  scheduled_at timestamp with time zone not null,
  duration integer not null default 60, -- duration in minutes
  video_link text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Reviews table
create table public.reviews (
  id uuid default uuid_generate_v4() primary key,
  booking_id uuid references public.bookings(id) on delete cascade not null,
  rating integer not null check (rating >= 1 and rating <= 5),
  comment text not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null,
  unique(booking_id)
);

-- Row Level Security (RLS) Policies
alter table public.users enable row level security;
alter table public.experts enable row level security;
alter table public.bookings enable row level security;
alter table public.reviews enable row level security;

-- Users policies
create policy "Users can view all users" on public.users for select using (true);
create policy "Users can update own profile" on public.users for update using (auth.uid() = id);

-- Experts policies
create policy "Anyone can view experts" on public.experts for select using (true);
create policy "Experts can update own profile" on public.experts for update using (
  auth.uid() = user_id
);
create policy "Users can create expert profile" on public.experts for insert with check (
  auth.uid() = user_id
);

-- Bookings policies
create policy "Users can view own bookings" on public.bookings for select using (
  auth.uid() = user_id or auth.uid() = (select user_id from public.experts where id = expert_id)
);
create policy "Users can create bookings" on public.bookings for insert with check (
  auth.uid() = user_id
);
create policy "Experts can update bookings" on public.bookings for update using (
  auth.uid() = (select user_id from public.experts where id = expert_id)
);

-- Reviews policies
create policy "Anyone can view reviews" on public.reviews for select using (true);
create policy "Users can create reviews for their bookings" on public.reviews for insert with check (
  auth.uid() = (select user_id from public.bookings where id = booking_id)
);

-- Functions to automatically update updated_at timestamp
create or replace function update_updated_at_column()
returns trigger as $$
begin
  new.updated_at = timezone('utc'::text, now());
  return new;
end;
$$ language plpgsql;

-- Create triggers for updated_at
create trigger update_users_updated_at before update on public.users
  for each row execute procedure update_updated_at_column();

create trigger update_experts_updated_at before update on public.experts
  for each row execute procedure update_updated_at_column();

create trigger update_bookings_updated_at before update on public.bookings
  for each row execute procedure update_updated_at_column();

create trigger update_reviews_updated_at before update on public.reviews
  for each row execute procedure update_updated_at_column();

-- Function to handle new user registration
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.users (id, email, name, role)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'name', new.email),
    coalesce(new.raw_user_meta_data->>'role', 'user')::user_role
  )
  on conflict (id) do nothing;
  return new;
end;
$$ language plpgsql security definer;

-- Trigger for new user registration
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- Note: Sample data should be created through the application's registration process
-- This ensures proper password hashing and user flow testing
-- 
-- To test the application:
-- 1. Register as an expert with email: expert1@example.com
-- 2. Register as a user with email: user1@example.com
-- 3. Complete expert profile setup through the dashboard
