export const dynamic = 'force-dynamic'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'
import { format, isPast } from 'date-fns'
import { PortalHeader } from '@/components/portal/Header'
import { PortalFooter } from '@/components/portal/Footer'
import { Calendar, Clock, FileText } from 'lucide-react'

const DIFFICULTY_COLORS: Record<string, string> = {
  beginner: 'bg-green-100 text-green-700',
  intermediate: 'bg-yellow-100 text-yellow-700',
  advanced: 'bg-red-100 text-red-700',
}

export default async function AssignmentsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/auth/login')

  const { data: profile } = await supabase.from('profiles').select('*').eq('id', user.id).single()

  const { data: assignments } = await supabase
    .from('assignments')
    .select('*, batches(name)')
    .eq('batch_id', profile?.batch_id || '')
    .order('due_date', { ascending: true })

  const { data: submissions } = await supabase
    .from('submissions')
    .select('*')
    .eq('student_id', user.id)

  return (
    <div className="min-h-screen bg-[#F5F5F5] flex flex-col">
      <PortalHeader userRole="student" userName={profile?.full_name} />
      <main className="flex-1 max-w-5xl mx-auto px-4 py-6 w-full">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-[#003366]">My Assignments</h1>
            <p className="text-gray-500 text-sm">Complete your ITR filing practice tasks</p>
          </div>
        </div>

        <div className="space-y-4">
          {assignments?.map(a => {
            const sub = submissions?.find(s => s.assignment_id === a.id)
            const overdue = a.due_date && isPast(new Date(a.due_date)) && sub?.status !== 'submitted' && sub?.status !== 'reviewed'
            return (
              <div key={a.id} className="bg-white rounded-lg border shadow-sm p-5 hover:shadow-md transition-shadow">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 flex-wrap mb-1">
                      <h3 className="font-bold text-gray-800">{a.title}</h3>
                      <span className={`text-xs px-2 py-0.5 rounded-full ${DIFFICULTY_COLORS[a.difficulty]}`}>
                        {a.difficulty}
                      </span>
                      {overdue && <span className="text-xs text-red-600 font-medium">⚠ Overdue</span>}
                    </div>
                    <p className="text-sm text-gray-600 mb-2">{a.description}</p>
                    <div className="flex items-center gap-4 text-xs text-gray-500">
                      <span><FileText size={12} className="inline mr-1" />AY {a.assessment_year}</span>
                      {a.due_date && (
                        <span><Calendar size={12} className="inline mr-1" />
                          Due: {format(new Date(a.due_date), 'dd MMM yyyy')}
                        </span>
                      )}
                      <span>Max Score: {a.max_score}</span>
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-2">
                    {sub && (
                      <span className={`text-xs px-2 py-1 rounded-full ${
                        sub.status === 'reviewed' ? 'bg-green-100 text-green-700' :
                        sub.status === 'submitted' ? 'bg-blue-100 text-blue-700' :
                        'bg-yellow-100 text-yellow-700'
                      }`}>
                        {sub.status === 'reviewed' && sub.score != null
                          ? `Score: ${sub.score}/${a.max_score}`
                          : sub.status.replace('_', ' ')}
                      </span>
                    )}
                    <Link
                      href={sub && sub.status !== 'pending' ? `/itr/${sub.id}/review` : `/itr/new/${a.id}`}
                      className="px-4 py-2 bg-[#003366] text-white rounded text-sm hover:bg-blue-900 transition-colors"
                    >
                      {sub?.status === 'reviewed' ? 'View Result' :
                       sub?.status === 'submitted' ? 'View Submission' :
                       sub?.status === 'in_progress' ? 'Continue Filing' : 'Start Filing'}
                    </Link>
                  </div>
                </div>
              </div>
            )
          })}

          {assignments?.length === 0 && (
            <div className="bg-white rounded-lg border p-12 text-center">
              <Clock size={40} className="text-gray-300 mx-auto mb-3" />
              <h3 className="font-medium text-gray-600">No assignments yet</h3>
              <p className="text-sm text-gray-400 mt-1">Your mentor will assign practice tasks here</p>
            </div>
          )}
        </div>
      </main>
      <PortalFooter />
    </div>
  )
}
