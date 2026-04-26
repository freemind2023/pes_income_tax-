-- ============================================================
-- INCOME TAX SIMULATION PLATFORM — Supabase Schema
-- Run this in Supabase SQL Editor
-- ============================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ─── BATCHES (create before profiles to allow FK) ────────────────────────────
CREATE TABLE IF NOT EXISTS batches (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  mentor_id UUID,
  description TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ─── PROFILES (extends auth.users) ───────────────────────────────────────────
CREATE TABLE IF NOT EXISTS profiles (
  id UUID REFERENCES auth.users PRIMARY KEY,
  full_name TEXT,
  pan_number TEXT UNIQUE,
  date_of_birth DATE,
  phone TEXT,
  role TEXT CHECK (role IN ('student', 'mentor', 'admin')) DEFAULT 'student',
  batch_id UUID REFERENCES batches(id),
  avatar_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Add FK from batches to profiles (mentor_id)
ALTER TABLE batches ADD CONSTRAINT batches_mentor_id_fkey
  FOREIGN KEY (mentor_id) REFERENCES profiles(id);

-- ─── ASSIGNMENTS ─────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS assignments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  description TEXT,
  mentor_id UUID REFERENCES profiles(id),
  batch_id UUID REFERENCES batches(id),
  due_date TIMESTAMPTZ,
  scenario_data JSONB,
  assessment_year TEXT DEFAULT '2024-25',
  difficulty TEXT CHECK (difficulty IN ('beginner', 'intermediate', 'advanced')) DEFAULT 'beginner',
  max_score INTEGER DEFAULT 100,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ─── SUBMISSIONS ─────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS submissions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  assignment_id UUID REFERENCES assignments(id) ON DELETE CASCADE,
  student_id UUID REFERENCES profiles(id),
  status TEXT CHECK (status IN ('pending', 'in_progress', 'submitted', 'reviewed')) DEFAULT 'pending',
  form_data JSONB,
  tax_computed JSONB,
  score INTEGER,
  mentor_feedback TEXT,
  submitted_at TIMESTAMPTZ,
  reviewed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ─── ITR FORMS ────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS itr_forms (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  submission_id UUID REFERENCES submissions(id) ON DELETE CASCADE,
  assessment_year TEXT,
  itr_type TEXT CHECK (itr_type IN ('ITR-1', 'ITR-2', 'ITR-3', 'ITR-4')),
  personal_info JSONB,
  income_details JSONB,
  deductions JSONB,
  tax_computation JSONB,
  bank_details JSONB,
  verification JSONB,
  is_filed BOOLEAN DEFAULT FALSE,
  filed_at TIMESTAMPTZ
);

-- ─── NOTIFICATIONS ────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES profiles(id),
  title TEXT,
  message TEXT,
  is_read BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ─── AUTO-CREATE PROFILE ON SIGNUP ───────────────────────────────────────────
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  INSERT INTO profiles (id, full_name, role)
  VALUES (
    NEW.id,
    NEW.raw_user_meta_data->>'full_name',
    COALESCE(NEW.raw_user_meta_data->>'role', 'student')
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE PROCEDURE handle_new_user();

-- ─── ROW LEVEL SECURITY ───────────────────────────────────────────────────────
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE batches ENABLE ROW LEVEL SECURITY;
ALTER TABLE assignments ENABLE ROW LEVEL SECURITY;
ALTER TABLE submissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE itr_forms ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;

-- PROFILES policies
CREATE POLICY "Users can view own profile" ON profiles FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users can update own profile" ON profiles FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "Mentors can view batch students" ON profiles FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM batches b
      WHERE b.id = profiles.batch_id AND b.mentor_id = auth.uid()
    )
    OR auth.uid() = id
    OR EXISTS (SELECT 1 FROM profiles p WHERE p.id = auth.uid() AND p.role = 'admin')
  );
CREATE POLICY "Service role can insert profiles" ON profiles FOR INSERT
  WITH CHECK (auth.uid() = id);

-- BATCHES policies
CREATE POLICY "Mentors manage own batches" ON batches FOR ALL USING (mentor_id = auth.uid());
CREATE POLICY "Students can view own batch" ON batches FOR SELECT
  USING (id IN (SELECT batch_id FROM profiles WHERE id = auth.uid()));
CREATE POLICY "Admins view all batches" ON batches FOR ALL
  USING (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'));

-- ASSIGNMENTS policies
CREATE POLICY "Mentors manage own assignments" ON assignments FOR ALL USING (mentor_id = auth.uid());
CREATE POLICY "Students view batch assignments" ON assignments FOR SELECT
  USING (batch_id IN (SELECT batch_id FROM profiles WHERE id = auth.uid()));
CREATE POLICY "Admins view all assignments" ON assignments FOR ALL
  USING (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'));

-- SUBMISSIONS policies
CREATE POLICY "Students manage own submissions" ON submissions FOR ALL USING (student_id = auth.uid());
CREATE POLICY "Mentors view batch submissions" ON submissions FOR SELECT
  USING (
    assignment_id IN (SELECT id FROM assignments WHERE mentor_id = auth.uid())
  );
CREATE POLICY "Mentors update submissions (review)" ON submissions FOR UPDATE
  USING (assignment_id IN (SELECT id FROM assignments WHERE mentor_id = auth.uid()));
CREATE POLICY "Admins view all submissions" ON submissions FOR ALL
  USING (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'));

-- NOTIFICATIONS policies
CREATE POLICY "Users view own notifications" ON notifications FOR ALL USING (user_id = auth.uid());

-- ─── INDEXES ─────────────────────────────────────────────────────────────────
CREATE INDEX IF NOT EXISTS idx_profiles_batch ON profiles(batch_id);
CREATE INDEX IF NOT EXISTS idx_profiles_role ON profiles(role);
CREATE INDEX IF NOT EXISTS idx_assignments_batch ON assignments(batch_id);
CREATE INDEX IF NOT EXISTS idx_assignments_mentor ON assignments(mentor_id);
CREATE INDEX IF NOT EXISTS idx_submissions_student ON submissions(student_id);
CREATE INDEX IF NOT EXISTS idx_submissions_assignment ON submissions(assignment_id);
CREATE INDEX IF NOT EXISTS idx_notifications_user ON notifications(user_id, is_read);

-- Enable Realtime for notifications
ALTER PUBLICATION supabase_realtime ADD TABLE notifications;
