-- Drop existing trigger to avoid conflicts
drop trigger if exists on_auth_user_created on auth.users;

-- Create trigger for new user registration
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();
