export const dynamic = 'force-dynamic'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'
import { format } from 'date-fns'
import { PortalHeader } from '@/components/portal/Header'
import { PortalFooter } from '@/components/portal/Footer'

export default async function HistoryPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/auth/login')

  const { data: profile } = await supabase.from('profiles').select('*').eq('id', user.id).single()

  const { data: submissions } = await supabase
    .from('submissions')
    .select('*, assignments(title, assessment_year, difficulty, max_score)')
    .eq('student_id', user.id)
    .order('created_at', { ascending: false })

  return (
    <div className="min-h-screen bg-[#F5F5F5] flex flex-col">
      <PortalHeader userRole="student" userName={profile?.full_name} />
      <main className="flex-1 max-w-4xl mx-auto px-4 py-6 w-full">
        <h1 className="text-2xl font-bold text-[#003366] mb-6">Filing History</h1>

        <div className="bg-white rounded-lg border shadow-sm overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-[#003366] text-white text-xs">
                <th className="text-left px-4 py-3">Assignment</th>
                <th className="text-left px-4 py-3 hidden sm:table-cell">AY</th>
                <th className="text-left px-4 py-3 hidden md:table-cell">Submitted</th>
                <th className="text-left px-4 py-3">Status</th>
                <th className="text-right px-4 py-3">Score</th>
                <th className="px-4 py-3"></th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {submissions?.map(s => (
                <tr key={s.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 font-medium">{s.assignments?.title}</td>
                  <td className="px-4 py-3 hidden sm:table-cell text-gray-500">{s.assignments?.assessment_year}</td>
                  <td className="px-4 py-3 hidden md:table-cell text-gray-500">
                    {s.submitted_at ? format(new Date(s.submitted_at), 'dd MMM yyyy') : '—'}
                  </td>
                  <td className="px-4 py-3">
                    <span className={`text-xs px-2 py-0.5 rounded-full ${
                      s.status === 'reviewed' ? 'bg-green-100 text-green-700' :
                      s.status === 'submitted' ? 'bg-blue-100 text-blue-700' :
                      s.status === 'in_progress' ? 'bg-yellow-100 text-yellow-700' :
                      'bg-gray-100 text-gray-600'
                    }`}>{s.status.replace('_', ' ')}</span>
                  </td>
                  <td className="px-4 py-3 text-right font-bold text-[#003366]">
                    {s.score != null ? `${s.score}/${s.assignments?.max_score}` : '—'}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <Link href={`/itr/${s.id}/review`} className="text-xs text-[#0066CC] hover:underline">
                      View
                    </Link>
                  </td>
                </tr>
              ))}
              {(!submissions || submissions.length === 0) && (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-gray-400">No submissions yet</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </main>
      <PortalFooter />
    </div>
  )
}
