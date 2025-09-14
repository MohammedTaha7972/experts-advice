-- Fix duplicate key error by checking if users exist first
-- This will only create users if they don't already exist

-- Check and create test user
DO $$
DECLARE
    user_uuid uuid;
    user_exists boolean := false;
BEGIN
    -- Check if user already exists in auth.users
    SELECT EXISTS(SELECT 1 FROM auth.users WHERE email = 'test@example.com') INTO user_exists;
    
    IF NOT user_exists THEN
        -- Insert into auth.users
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
    END IF;
    
    -- Get user ID and create profile if not exists
    SELECT id INTO user_uuid FROM auth.users WHERE email = 'test@example.com';
    
    -- Insert into public.users if not exists
    INSERT INTO public.users (id, email, name, role, created_at, updated_at)
    VALUES (user_uuid, 'test@example.com', 'Test User', 'user', now(), now())
    ON CONFLICT (id) DO NOTHING;
END $$;

-- Check and create expert user
DO $$
DECLARE
    expert_uuid uuid;
    expert_exists boolean := false;
BEGIN
    -- Check if expert already exists in auth.users
    SELECT EXISTS(SELECT 1 FROM auth.users WHERE email = 'expert@example.com') INTO expert_exists;
    
    IF NOT expert_exists THEN
        -- Insert into auth.users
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
    END IF;
    
    -- Get expert ID and create profiles if not exist
    SELECT id INTO expert_uuid FROM auth.users WHERE email = 'expert@example.com';
    
    -- Insert into public.users if not exists
    INSERT INTO public.users (id, email, name, role, created_at, updated_at)
    VALUES (expert_uuid, 'expert@example.com', 'Test Expert', 'expert', now(), now())
    ON CONFLICT (id) DO NOTHING;
    
    -- Insert into experts table if not exists
    INSERT INTO public.experts (id, user_id, domain, bio, hourly_rate, availability, created_at, updated_at)
    VALUES (gen_random_uuid(), expert_uuid, 'Technology', 'Expert in software development and tech consulting', 50, true, now(), now())
    ON CONFLICT (user_id) DO NOTHING;
END $$;
