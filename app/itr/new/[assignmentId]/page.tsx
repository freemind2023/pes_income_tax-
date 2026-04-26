export const dynamic = 'force-dynamic'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { ITRWizard } from '@/components/portal/ITRWizard'

interface Props {
  params: Promise<{ assignmentId: string }>
}

export default async function NewITRPage({ params }: Props) {
  const { assignmentId } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/auth/login')

  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single()

  const { data: assignment } = await supabase
    .from('assignments')
    .select('*')
    .eq('id', assignmentId)
    .single()

  if (!assignment) redirect('/assignments')

  // Get or create submission
  let { data: submission } = await supabase
    .from('submissions')
    .select('*')
    .eq('assignment_id', assignmentId)
    .eq('student_id', user.id)
    .single()

  if (!submission) {
    const { data: newSub } = await supabase
      .from('submissions')
      .insert({
        assignment_id: assignmentId,
        student_id: user.id,
        status: 'in_progress',
      })
      .select()
      .single()
    submission = newSub
  }

  return (
    <ITRWizard
      profile={profile}
      assignment={assignment}
      submission={submission}
    />
  )
}
