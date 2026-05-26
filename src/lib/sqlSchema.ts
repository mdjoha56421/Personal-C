/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export const SQL_SCHEMA = `-- 1. Create profiles Table
CREATE TABLE IF NOT EXISTS public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  funny_name text NOT NULL,
  avatar_color text,
  created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 2. Create rooms Table
CREATE TABLE IF NOT EXISTS public.rooms (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  description text,
  created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 3. Create messages Table
CREATE TABLE IF NOT EXISTS public.messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  room_id uuid REFERENCES public.rooms(id) ON DELETE CASCADE,
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  funny_name text NOT NULL,
  content text NOT NULL,
  created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 4. Enable Row Level Security (RLS)
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.rooms ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;

-- 5. Set up RLS Policies
-- Profiles: public can view; current session can write
CREATE POLICY "Allow public read profiles" ON public.profiles 
  FOR SELECT USING (true);
CREATE POLICY "Allow current user insert profiles" ON public.profiles 
  FOR INSERT WITH CHECK (auth.uid() = id);
CREATE POLICY "Allow current user update profiles" ON public.profiles 
  FOR UPDATE USING (auth.uid() = id);

-- Rooms: public can read; authenticated users can seed
CREATE POLICY "Allow public read rooms" ON public.rooms 
  FOR SELECT USING (true);
CREATE POLICY "Allow authenticated insert rooms" ON public.rooms 
  FOR INSERT WITH CHECK (auth.role() = 'authenticated');

-- Messages: public can read; users can insert only if they match their user_id
CREATE POLICY "Allow public read messages" ON public.messages 
  FOR SELECT USING (true);
CREATE POLICY "Allow current user insert messages" ON public.messages 
  FOR INSERT WITH CHECK (auth.uid() = user_id);

-- 6. Activate Supabase Realtime Broadcasts on messages safely
do $$
begin
  if not exists (
    select 1 
    from pg_publication_rel pr
    join pg_publication p on p.oid = pr.prpubid
    join pg_class c on c.oid = pr.prrelid
    join pg_namespace n on n.oid = c.relnamespace
    where p.pubname = 'supabase_realtime' 
      and n.nspname = 'public' 
      and c.relname = 'messages'
  ) then
    alter publication supabase_realtime add table public.messages;
  end if;
end $$;`;
