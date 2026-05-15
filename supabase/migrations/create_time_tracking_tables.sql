-- Time Tracking Tables Migration
-- Run this in Supabase SQL Editor to create the necessary tables

-- 1. Create time_logs table
CREATE TABLE IF NOT EXISTS public.time_logs (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES public.user_profiles(user_id) ON DELETE CASCADE,
  project_id UUID REFERENCES public.projects(id) ON DELETE SET NULL,
  task_description TEXT,
  start_time TIMESTAMPTZ NOT NULL,
  end_time TIMESTAMPTZ,
  duration_hours DECIMAL(10, 2) NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  billable_rate DECIMAL(10, 2),
  activity_score DECIMAL(5, 2) CHECK (activity_score BETWEEN 0 AND 100),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  approved_by UUID REFERENCES public.user_profiles(user_id) ON DELETE SET NULL,
  approved_at TIMESTAMPTZ,
  rejection_reason TEXT
);

-- 2. Create timer_sessions table
CREATE TABLE IF NOT EXISTS public.timer_sessions (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES public.user_profiles(user_id) ON DELETE CASCADE,
  project_id UUID REFERENCES public.projects(id) ON DELETE SET NULL,
  task_description TEXT,
  start_time TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  is_active BOOLEAN NOT NULL DEFAULT true,
  last_activity TIMESTAMPTZ DEFAULT NOW(),
  activity_data JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Create activity_tracking table
CREATE TABLE IF NOT EXISTS public.activity_tracking (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES public.user_profiles(user_id) ON DELETE CASCADE,
  session_id UUID NOT NULL REFERENCES public.timer_sessions(id) ON DELETE CASCADE,
  timestamp TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  keyboard_events INTEGER NOT NULL DEFAULT 0,
  mouse_events INTEGER NOT NULL DEFAULT 0,
  app_focus_score DECIMAL(5, 2) NOT NULL DEFAULT 0,
  total_score DECIMAL(5, 2) NOT NULL DEFAULT 0
);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_time_logs_user_id ON public.time_logs(user_id);
CREATE INDEX IF NOT EXISTS idx_time_logs_project_id ON public.time_logs(project_id);
CREATE INDEX IF NOT EXISTS idx_time_logs_status ON public.time_logs(status);
CREATE INDEX IF NOT EXISTS idx_time_logs_created_at ON public.time_logs(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_time_logs_date ON public.time_logs(start_time DESC);

CREATE INDEX IF NOT EXISTS idx_timer_sessions_user_id ON public.timer_sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_timer_sessions_is_active ON public.timer_sessions(is_active);

CREATE INDEX IF NOT EXISTS idx_activity_tracking_user_id ON public.activity_tracking(user_id);
CREATE INDEX IF NOT EXISTS idx_activity_tracking_session_id ON public.activity_tracking(session_id);
CREATE INDEX IF NOT EXISTS idx_activity_tracking_timestamp ON public.activity_tracking(timestamp DESC);

-- Enable Row Level Security
ALTER TABLE public.time_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.timer_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.activity_tracking ENABLE ROW LEVEL SECURITY;

-- RLS Policies for time_logs
-- Users can see their own time logs
CREATE POLICY "Users can view own time logs"
  ON public.time_logs FOR SELECT
  USING (auth.uid() = user_id);

-- Admins can view all time logs
CREATE POLICY "Admins can view all time logs"
  ON public.time_logs FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.user_roles
      WHERE user_roles.user_id = auth.uid()
      AND user_roles.role = 'admin'
    )
  );

-- Users can insert their own time logs
CREATE POLICY "Users can insert own time logs"
  ON public.time_logs FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Users can update their own pending time logs
CREATE POLICY "Users can update own pending time logs"
  ON public.time_logs FOR UPDATE
  USING (
    auth.uid() = user_id
    AND status = 'pending'
  );

-- Admins can update any time logs (approve/reject)
CREATE POLICY "Admins can update any time logs"
  ON public.time_logs FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM public.user_roles
      WHERE user_roles.user_id = auth.uid()
      AND user_roles.role = 'admin'
    )
  );

-- RLS Policies for timer_sessions
-- Users can see their own timer sessions
CREATE POLICY "Users can view own timer sessions"
  ON public.timer_sessions FOR SELECT
  USING (auth.uid() = user_id);

-- Admins can view all timer sessions
CREATE POLICY "Admins can view all timer sessions"
  ON public.timer_sessions FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.user_roles
      WHERE user_roles.user_id = auth.uid()
      AND user_roles.role = 'admin'
    )
  );

-- Users can insert their own timer sessions
CREATE POLICY "Users can insert own timer sessions"
  ON public.timer_sessions FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Users can update their own timer sessions
CREATE POLICY "Users can update own timer sessions"
  ON public.timer_sessions FOR UPDATE
  USING (auth.uid() = user_id);

-- RLS Policies for activity_tracking
-- Users can see their own activity tracking
CREATE POLICY "Users can view own activity tracking"
  ON public.activity_tracking FOR SELECT
  USING (auth.uid() = user_id);

-- Admins can view all activity tracking
CREATE POLICY "Admins can view all activity tracking"
  ON public.activity_tracking FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.user_roles
      WHERE user_roles.user_id = auth.uid()
      AND user_roles.role = 'admin'
    )
  );

-- Users can insert their own activity tracking
CREATE POLICY "Users can insert own activity tracking"
  ON public.activity_tracking FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger to auto-update updated_at
CREATE TRIGGER update_time_logs_updated_at
  BEFORE UPDATE ON public.time_logs
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Grant necessary permissions
GRANT ALL ON public.time_logs TO authenticated;
GRANT ALL ON public.timer_sessions TO authenticated;
GRANT ALL ON public.activity_tracking TO authenticated;
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO authenticated;
