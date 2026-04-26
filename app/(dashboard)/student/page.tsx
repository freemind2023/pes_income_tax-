export const dynamic = 'force-dynamic'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'
import { StudentDashboard } from '@/components/dashboard/StudentDashboard'

export default async function StudentDashboardPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/auth/login')

  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single()

  if (profile?.role !== 'student') redirect(`/dashboard/${profile?.role || 'student'}`)

  const { data: assignments } = await supabase
    .from('assignments')
    .select('*, batches(name)')
    .eq('batch_id', profile.batch_id || '')
    .order('due_date', { ascending: true })

  const { data: submissions } = await supabase
    .from('submissions')
    .select('*, assignments(title, assessment_year, difficulty)')
    .eq('student_id', user.id)
    .order('created_at', { ascending: false })

  const { data: notifications } = await supabase
    .from('notifications')
    .select('*')
    .eq('user_id', user.id)
    .eq('is_read', false)
    .order('created_at', { ascending: false })
    .limit(5)

  return (
    <StudentDashboard
      profile={profile}
      assignments={assignments || []}
      submissions={submissions || []}
      notifications={notifications || []}
    />
  )
}
