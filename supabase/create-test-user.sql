-- Create a test user directly in auth.users and public.users
-- This allows immediate login without registration

-- First, insert into auth.users (Supabase's auth table)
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
  gen_random_uuid(),
  'authenticated',
  'authenticated',
  'test@example.com',
  crypt('password123', gen_salt('bf')),
  now(),
  now(),
  now(),
  '{"provider": "email", "providers": ["email"]}',
  '{"name": "Test User", "role": "user"}',
  false,
  '',
  '',
  '',
  ''
);

-- Get the user ID we just created
DO $$
DECLARE
    user_uuid uuid;
BEGIN
    SELECT id INTO user_uuid FROM auth.users WHERE email = 'test@example.com';
    
    -- Insert into public.users table
    INSERT INTO public.users (id, email, name, role, created_at, updated_at)
    VALUES (user_uuid, 'test@example.com', 'Test User', 'user', now(), now());
END $$;

-- Create an expert user as well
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
  gen_random_uuid(),
  'authenticated',
  'authenticated',
  'expert@example.com',
  crypt('password123', gen_salt('bf')),
  now(),
  now(),
  now(),
  '{"provider": "email", "providers": ["email"]}',
  '{"name": "Test Expert", "role": "expert"}',
  false,
  '',
  '',
  '',
  ''
);

-- Get the expert user ID and create profile
DO $$
DECLARE
    expert_uuid uuid;
BEGIN
    SELECT id INTO expert_uuid FROM auth.users WHERE email = 'expert@example.com';
    
    -- Insert into public.users table
    INSERT INTO public.users (id, email, name, role, created_at, updated_at)
    VALUES (expert_uuid, 'expert@example.com', 'Test Expert', 'expert', now(), now());
    
    -- Insert into experts table
    INSERT INTO public.experts (id, user_id, domain, bio, hourly_rate, availability, created_at, updated_at)
    VALUES (gen_random_uuid(), expert_uuid, 'Technology', 'Expert in software development and tech consulting', 50, true, now(), now());
END $$;
