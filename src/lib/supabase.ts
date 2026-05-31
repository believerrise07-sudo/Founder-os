import { createClient } from '@supabase/supabase-js';

// Access Supabase variables dynamically, checking both Vite env and process.env (for server context)
const supabaseUrl = (import.meta as any).env.VITE_SUPABASE_URL || '';
const supabaseAnonKey = (import.meta as any).env.VITE_SUPABASE_ANON_KEY || '';

export const supabase = (supabaseUrl && supabaseAnonKey && supabaseUrl !== 'MY_SUPABASE_URL')
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null;

export const isSupabaseConfigured = () => {
  return !!supabase;
};

/**
 * SQL Schema script to declare matching PostgreSQL tables in the Supabase Editor.
 * This is provided in the developer console utility for seamless deployment.
 */
export const SUPABASE_SQL_SCHEMA = `-- FounderOS Complete Supabase Schema
-- Run this in your Supabase SQL Editor to bootstrap the system tables.

-- 1. Profiles Table
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  full_name TEXT NOT NULL,
  avatar_url TEXT,
  level INTEGER DEFAULT 1,
  xp INTEGER DEFAULT 0,
  next_level_xp INTEGER DEFAULT 5000,
  current_streak INTEGER DEFAULT 0,
  best_streak INTEGER DEFAULT 0,
  weekly_score INTEGER DEFAULT 0,
  monthly_score INTEGER DEFAULT 0,
  total_tasks_completed INTEGER DEFAULT 0,
  joined_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS on Profiles
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can only write/read their own profile" 
  ON public.profiles FOR ALL USING (auth.uid() = id);

-- 2. Tasks Table
CREATE TABLE IF NOT EXISTS public.tasks (
  id TEXT PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  category TEXT NOT NULL, -- 'Agency' | 'SaaS' | 'Deen Discipline' | 'Digital Products' | 'Personal'
  completed BOOLEAN DEFAULT FALSE,
  date TEXT NOT NULL, -- YYYY-MM-DD
  difficulty TEXT NOT NULL DEFAULT 'medium', -- 'easy' | 'medium' | 'hard'
  xp_reward INTEGER DEFAULT 100,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS on Tasks
ALTER TABLE public.tasks ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can manage their own tasks" 
  ON public.tasks FOR ALL USING (auth.uid() = user_id);

-- 3. Habits Table
CREATE TABLE IF NOT EXISTS public.habits (
  id TEXT PRIMARY KEY,
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  freq TEXT NOT NULL DEFAULT 'daily', -- 'daily' | 'weekly'
  current_streak INTEGER DEFAULT 0,
  best_streak INTEGER DEFAULT 0,
  history JSONB DEFAULT '{}'::jsonb, -- date string -> boolean
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS on Habits
ALTER TABLE public.habits ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can manage their own habits" 
  ON public.habits FOR ALL USING (auth.uid() = user_id);

-- 4. Weekly Reviews Table
CREATE TABLE IF NOT EXISTS public.weekly_reviews (
  id TEXT PRIMARY KEY,
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  week_ending TEXT NOT NULL, -- YYYY-MM-DD
  wins TEXT[] DEFAULT '{}',
  failures TEXT[] DEFAULT '{}',
  lessons TEXT[] DEFAULT '{}',
  improvements TEXT[] DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS on Weekly Reviews
ALTER TABLE public.weekly_reviews ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can manage their own reviews" 
  ON public.weekly_reviews FOR ALL USING (auth.uid() = user_id);

-- 5. Sunday Plans Table
CREATE TABLE IF NOT EXISTS public.sunday_plans (
  id TEXT PRIMARY KEY,
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  week_starting TEXT NOT NULL, -- YYYY-MM-DD
  core_focus TEXT NOT NULL,
  revenue_goal TEXT NOT NULL DEFAULT '0',
  primary_task TEXT NOT NULL,
  high_impact_tasks TEXT[] DEFAULT '{}',
  micro_goals TEXT[] DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS on Sunday Plans
ALTER TABLE public.sunday_plans ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can manage their own sunday plans" 
  ON public.sunday_plans FOR ALL USING (auth.uid() = user_id);

-- 6. Strategic Goals Table
CREATE TABLE IF NOT EXISTS public.strategic_goals (
  id TEXT PRIMARY KEY,
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  category TEXT NOT NULL, -- 'Agency' | 'SaaS' | 'Deen Discipline' | 'Digital Products' | 'Personal'
  target INTEGER DEFAULT 100, -- e.g. 5000 MRR, or numeric progress target
  progress INTEGER DEFAULT 0,
  deadline TEXT NOT NULL, -- YYYY-MM-DD
  completed BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS on Strategic Goals
ALTER TABLE public.strategic_goals ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can manage their own goals" 
  ON public.strategic_goals FOR ALL USING (auth.uid() = user_id);

-- 7. Achievements Sync Table
CREATE TABLE IF NOT EXISTS public.achievements (
  id TEXT PRIMARY KEY,
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  unlocked BOOLEAN DEFAULT FALSE,
  unlocked_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS on Achievements
ALTER TABLE public.achievements ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can manage their own achievements" 
  ON public.achievements FOR ALL USING (auth.uid() = user_id);
`;
