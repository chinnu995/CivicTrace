-- CivicTrace AI — Initial PostgreSQL / Supabase Schema
-- Enables UUID and PostGIS-compatible coordinate indexing

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. Profiles (extends auth.users)
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  email TEXT UNIQUE NOT NULL,
  full_name TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('citizen', 'admin', 'worker')) DEFAULT 'citizen',
  department_id UUID,
  phone TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Municipal Departments
CREATE TABLE IF NOT EXISTS public.departments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  code TEXT UNIQUE NOT NULL,
  active_workers INTEGER NOT NULL DEFAULT 0,
  avg_resolution_hours INTEGER NOT NULL DEFAULT 48,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. Civic Complaints (Canonical & Reported Cases)
CREATE TABLE IF NOT EXISTS public.complaints (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  case_number TEXT UNIQUE NOT NULL,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  category TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'Submitted',
  priority TEXT NOT NULL DEFAULT 'Medium',
  priority_score INTEGER NOT NULL DEFAULT 50 CHECK (priority_score BETWEEN 0 AND 100),
  priority_breakdown JSONB NOT NULL DEFAULT '{}'::jsonb,
  lat DOUBLE PRECISION NOT NULL,
  lng DOUBLE PRECISION NOT NULL,
  address TEXT NOT NULL,
  ward TEXT,
  image_url TEXT NOT NULL,
  citizen_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  department_id UUID REFERENCES public.departments(id) ON DELETE SET NULL,
  assigned_worker_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  supporting_reports_count INTEGER NOT NULL DEFAULT 1,
  ai_analysis JSONB NOT NULL DEFAULT '{}'::jsonb,
  merged_into_case_id UUID REFERENCES public.complaints(id) ON DELETE SET NULL,
  due_date TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. Duplicate Candidates
CREATE TABLE IF NOT EXISTS public.duplicate_candidates (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  canonical_case_id UUID NOT NULL REFERENCES public.complaints(id) ON DELETE CASCADE,
  duplicate_case_id UUID NOT NULL REFERENCES public.complaints(id) ON DELETE CASCADE,
  distance_meters INTEGER NOT NULL,
  image_similarity INTEGER NOT NULL,
  category_match BOOLEAN NOT NULL DEFAULT TRUE,
  overall_similarity_score INTEGER NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('pending', 'approved', 'rejected', 'deferred')) DEFAULT 'pending',
  detected_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. Repair Evidence & Before/After AI Comparison
CREATE TABLE IF NOT EXISTS public.repair_evidence (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  case_id UUID NOT NULL REFERENCES public.complaints(id) ON DELETE CASCADE,
  attempt_number INTEGER NOT NULL DEFAULT 1,
  before_image_url TEXT NOT NULL,
  after_image_url TEXT NOT NULL,
  worker_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  work_notes TEXT NOT NULL,
  ai_comparison JSONB,
  submitted_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 6. Immutable Digital Audit Trail / Timeline
CREATE TABLE IF NOT EXISTS public.timeline_events (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  case_id UUID NOT NULL REFERENCES public.complaints(id) ON DELETE CASCADE,
  event_type TEXT NOT NULL,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  actor_name TEXT NOT NULL,
  actor_role TEXT NOT NULL,
  status_from TEXT,
  status_to TEXT,
  reason TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 7. Notifications
CREATE TABLE IF NOT EXISTS public.notifications (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  case_id UUID REFERENCES public.complaints(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  type TEXT NOT NULL,
  is_read BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes for fast geospatial & status queries
CREATE INDEX IF NOT EXISTS idx_complaints_status ON public.complaints(status);
CREATE INDEX IF NOT EXISTS idx_complaints_priority ON public.complaints(priority);
CREATE INDEX IF NOT EXISTS idx_complaints_coords ON public.complaints(lat, lng);
CREATE INDEX IF NOT EXISTS idx_timeline_case_id ON public.timeline_events(case_id);
