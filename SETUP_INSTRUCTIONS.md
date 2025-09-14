# Fix Authentication Error - Setup Instructions

## The Problem
You're getting "Invalid login credentials" because the demo users don't exist in your Supabase database yet.

## Solution: Run SQL Script in Supabase

### Step 1: Open Supabase Dashboard
1. Go to [supabase.com](https://supabase.com)
2. Sign in to your account
3. Select your project: `wwdpdbmdslfogsvuevwx`

### Step 2: Execute SQL Script
1. Click **SQL Editor** in the left sidebar
2. Click **New Query**
3. Copy the ENTIRE content below and paste it into the editor
4. Click **Run** (or press Ctrl+Enter)

### Step 3: SQL Script to Run

```sql
-- Create demo users for testing the Expert Advice Platform
-- Run this in Supabase SQL Editor

-- Create demo user account
INSERT INTO auth.users (
  instance_id,
  id,
  aud,
  role,
  email,
  encrypted_password,
  email_confirmed_at,
  created_at,
  updated_at,
  raw_app_meta_data,
  raw_user_meta_data,
  is_super_admin,
  confirmation_token,
  email_change,
  email_change_token_new,
  recovery_token
) VALUES (
  '00000000-0000-0000-0000-000000000000',
  '11111111-1111-1111-1111-111111111111',
  'authenticated',
  'authenticated',
  'user1@example.com',
  crypt('password123', gen_salt('bf')),
  now(),
  now(),
  now(),
  '{"provider": "email", "providers": ["email"]}',
  '{"name": "John User", "role": "user"}',
  false,
  '',
  '',
  '',
  ''
) ON CONFLICT (id) DO NOTHING;

-- Create demo expert account
INSERT INTO auth.users (
  instance_id,
  id,
  aud,
  role,
  email,
  encrypted_password,
  email_confirmed_at,
  created_at,
  updated_at,
  raw_app_meta_data,
  raw_user_meta_data,
  is_super_admin,
  confirmation_token,
  email_change,
  email_change_token_new,
  recovery_token
) VALUES (
  '00000000-0000-0000-0000-000000000000',
  '22222222-2222-2222-2222-222222222222',
  'authenticated',
  'authenticated',
  'expert1@example.com',
  crypt('password123', gen_salt('bf')),
  now(),
  now(),
  now(),
  '{"provider": "email", "providers": ["email"]}',
  '{"name": "Dr. Jane Expert", "role": "expert"}',
  false,
  '',
  '',
  '',
  ''
) ON CONFLICT (id) DO NOTHING;

-- Insert into public.users table for the user
INSERT INTO public.users (id, email, name, role, created_at, updated_at)
VALUES (
  '11111111-1111-1111-1111-111111111111',
  'user1@example.com',
  'John User',
  'user',
  now(),
  now()
) ON CONFLICT (id) DO NOTHING;

-- Insert into public.users table for the expert
INSERT INTO public.users (id, email, name, role, created_at, updated_at)
VALUES (
  '22222222-2222-2222-2222-222222222222',
  'expert1@example.com',
  'Dr. Jane Expert',
  'expert',
  now(),
  now()
) ON CONFLICT (id) DO NOTHING;

-- Create expert profile
INSERT INTO public.experts (id, user_id, domain, bio, hourly_rate, availability, created_at, updated_at)
VALUES (
  '33333333-3333-3333-3333-333333333333',
  '22222222-2222-2222-2222-222222222222',
  'Technology & Software Development',
  'Experienced software engineer with 10+ years in full-stack development, cloud architecture, and technical consulting. Specializing in React, Node.js, Python, and system design.',
  75.00,
  'Available weekdays 9AM-6PM EST, weekends by appointment',
  now(),
  now()
) ON CONFLICT (user_id) DO NOTHING;

-- Create a sample booking for testing
INSERT INTO public.bookings (id, user_id, expert_id, status, scheduled_at, duration, video_link, created_at, updated_at)
VALUES (
  '44444444-4444-4444-4444-444444444444',
  '11111111-1111-1111-1111-111111111111',
  '33333333-3333-3333-3333-333333333333',
  'confirmed',
  now() + interval '1 day',
  60,
  'https://meet.example.com/demo-call',
  now(),
  now()
) ON CONFLICT (id) DO NOTHING;
```

### Step 4: Verify Setup
After running the script:
1. Go to **Authentication** > **Users** - you should see 2 users
2. Go to **Table Editor** > **users** - you should see the user profiles
3. Go to **Table Editor** > **experts** - you should see the expert profile

### Step 5: Test Login
Now you can login with these credentials:

**Expert Account:**
- Email: expert1@example.com
- Password: password123

**User Account:**
- Email: user1@example.com  
- Password: password123

## Alternative: Use Registration
If the SQL script doesn't work, you can also create accounts by:
1. Going to your app homepage
2. Clicking "Join as User" or "Join as Expert"
3. Filling out the registration form

The authentication error will be fixed once you complete this database setup.
