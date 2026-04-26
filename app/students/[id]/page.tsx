export const dynamic = 'force-dynamic'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'
import { format } from 'date-fns'
import { PortalHeader } from '@/components/portal/Header'
import { PortalFooter } from '@/components/portal/Footer'

interface Props {
  params: Promise<{ id: string }>
}

export default async function StudentDetailPage({ params }: Props) {
  const { id } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/auth/login')

  const { data: myProfile } = await supabase.from('profiles').select('*').eq('id', user.id).single()
  const { data: student } = await supabase.from('profiles').select('*, batches(name)').eq('id', id).single()

  if (!student) redirect('/students')

  const { data: submissions } = await supabase
    .from('submissions')
    .select('*, assignments(title, assessment_year, max_score, difficulty)')
    .eq('student_id', id)
    .order('created_at', { ascending: false })

  return (
    <div className="min-h-screen bg-[#F5F5F5] flex flex-col">
      <PortalHeader userRole={myProfile?.role} userName={myProfile?.full_name} />
      <main className="flex-1 max-w-4xl mx-auto px-4 py-6 w-full">
        <div className="flex items-center gap-4 mb-6">
          <Link href="/students" className="text-sm text-[#0066CC] hover:underline">← Students</Link>
          <h1 className="text-2xl font-bold text-[#003366]">{student.full_name}</h1>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white rounded-lg border shadow-sm p-4">
            <h2 className="font-bold text-[#003366] mb-3">Profile</h2>
            {[
              { label: 'PAN', value: student.pan_number },
              { label: 'DOB', value: student.date_of_birth ? format(new Date(student.date_of_birth), 'dd MMM yyyy') : '—' },
              { label: 'Phone', value: student.phone },
              { label: 'Batch', value: (student.batches as any)?.name },
            ].map(i => (
              <div key={i.label} className="mb-2">
                <div className="text-xs text-gray-500">{i.label}</div>
                <div className="font-medium text-sm">{i.value || '—'}</div>
              </div>
            ))}
          </div>

          <div className="md:col-span-2 bg-white rounded-lg border shadow-sm overflow-hidden">
            <div className="bg-[#003366] text-white px-4 py-2 text-sm font-semibold">Submissions</div>
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50 text-xs text-gray-600 border-b">
                  <th className="text-left px-4 py-2">Assignment</th>
                  <th className="text-left px-4 py-2">Status</th>
                  <th className="text-right px-4 py-2">Score</th>
                  <th className="px-4 py-2"></th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {submissions?.map(s => (
                  <tr key={s.id} className="hover:bg-gray-50">
                    <td className="px-4 py-2">{s.assignments?.title}</td>
                    <td className="px-4 py-2">
                      <span className={`text-xs px-2 py-0.5 rounded-full ${
                        s.status === 'reviewed' ? 'bg-green-100 text-green-700' :
                        s.status === 'submitted' ? 'bg-blue-100 text-blue-700' :
                        'bg-yellow-100 text-yellow-700'
                      }`}>{s.status.replace('_', ' ')}</span>
                    </td>
                    <td className="px-4 py-2 text-right font-bold">
                      {s.score != null ? `${s.score}/${s.assignments?.max_score}` : '—'}
                    </td>
                    <td className="px-4 py-2 text-right">
                      <Link href={`/assignments/${s.assignment_id}/review?submission=${s.id}`} className="text-xs text-[#0066CC] hover:underline">
                        {s.status === 'submitted' ? 'Review' : 'View'}
                      </Link>
                    </td>
                  </tr>
                ))}
                {!submissions?.length && (
                  <tr><td colSpan={4} className="px-4 py-6 text-center text-gray-400">No submissions yet</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </main>
      <PortalFooter />
    </div>
  )
}
