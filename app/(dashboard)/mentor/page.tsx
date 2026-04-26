export const dynamic = 'force-dynamic'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { MentorDashboard } from '@/components/dashboard/MentorDashboard'

export default async function MentorDashboardPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/auth/login')

  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single()

  if (profile?.role !== 'mentor') redirect(`/dashboard/${profile?.role || 'student'}`)

  const { data: batches } = await supabase
    .from('batches')
    .select('*, profiles(id, full_name, pan_number)')
    .eq('mentor_id', user.id)

  const { data: assignments } = await supabase
    .from('assignments')
    .select('*')
    .eq('mentor_id', user.id)
    .order('created_at', { ascending: false })

  const assignmentIds = assignments?.map(a => a.id) || []
  const { data: submissions } = assignmentIds.length > 0
    ? await supabase
        .from('submissions')
        .select('*, profiles(full_name), assignments(title)')
        .in('assignment_id', assignmentIds)
        .order('submitted_at', { ascending: false })
    : { data: [] }

  return (
    <MentorDashboard
      profile={profile}
      batches={batches || []}
      assignments={assignments || []}
      submissions={submissions || []}
    />
  )
}
