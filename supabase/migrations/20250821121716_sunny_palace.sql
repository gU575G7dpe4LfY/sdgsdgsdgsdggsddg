/*
  # Fix user registration trigger

  1. Database Functions
    - Create or replace `handle_new_user()` function to automatically create profiles
    - Function extracts username from user metadata and creates profile entry

  2. Triggers
    - Create trigger `on_auth_user_created` on auth.users table
    - Automatically calls handle_new_user() when new users register

  3. Security
    - Function runs with SECURITY DEFINER to have proper permissions
    - Handles profile creation seamlessly during registration
*/

-- Create or replace the function to handle new user sign-ups
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, username, email)
  VALUES (
    NEW.id, 
    COALESCE(NEW.raw_user_meta_data->>'username', 'user_' || substr(NEW.id::text, 1, 8)),
    NEW.email
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Drop the trigger if it exists and recreate it
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;

-- Create the trigger to call the function on new user inserts
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();