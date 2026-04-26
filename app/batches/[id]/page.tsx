export const dynamic = 'force-dynamic'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'
import { PortalHeader } from '@/components/portal/Header'
import { PortalFooter } from '@/components/portal/Footer'

interface Props {
  params: Promise<{ id: string }>
}

export default async function BatchDetailPage({ params }: Props) {
  const { id } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/auth/login')

  const { data: profile } = await supabase.from('profiles').select('*').eq('id', user.id).single()
  const { data: batch } = await supabase.from('batches').select('*').eq('id', id).single()
  const { data: students } = await supabase
    .from('profiles')
    .select('*, submissions(score, status, assignment_id)')
    .eq('batch_id', id)
    .eq('role', 'student')

  if (!batch) redirect('/batches')

  return (
    <div className="min-h-screen bg-[#F5F5F5] flex flex-col">
      <PortalHeader userRole={profile?.role} userName={profile?.full_name} />
      <main className="flex-1 max-w-4xl mx-auto px-4 py-6 w-full">
        <div className="flex items-center gap-4 mb-6">
          <Link href="/batches" className="text-sm text-[#0066CC] hover:underline">← Batches</Link>
          <h1 className="text-2xl font-bold text-[#003366]">{batch.name}</h1>
        </div>

        <div className="bg-blue-50 border border-blue-200 rounded p-3 mb-4 text-sm">
          Share this Batch Code with students:{' '}
          <strong className="font-mono text-[#003366]">{id}</strong>
        </div>

        <div className="bg-white rounded-lg border shadow-sm overflow-hidden">
          <div className="bg-[#003366] text-white px-4 py-2 text-sm font-semibold">
            Students ({students?.length || 0})
          </div>
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50 text-xs text-gray-600 border-b">
                <th className="text-left px-4 py-2">Name</th>
                <th className="text-left px-4 py-2 hidden sm:table-cell">PAN</th>
                <th className="text-right px-4 py-2">Submissions</th>
                <th className="text-right px-4 py-2">Avg Score</th>
                <th className="px-4 py-2"></th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {students?.map(s => {
                const reviewed = s.submissions?.filter((sub: any) => sub.status === 'reviewed' && sub.score != null) || []
                const avg = reviewed.length > 0 ? reviewed.reduce((acc: number, sub: any) => acc + sub.score, 0) / reviewed.length : null
                return (
                  <tr key={s.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 font-medium">{s.full_name}</td>
                    <td className="px-4 py-3 hidden sm:table-cell text-gray-500 font-mono text-xs">{s.pan_number}</td>
                    <td className="px-4 py-3 text-right">{s.submissions?.length || 0}</td>
                    <td className="px-4 py-3 text-right font-bold text-[#003366]">
                      {avg != null ? `${avg.toFixed(0)}%` : '—'}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Link href={`/students/${s.id}`} className="text-xs text-[#0066CC] hover:underline">View</Link>
                    </td>
                  </tr>
                )
              })}
              {(!students || students.length === 0) && (
                <tr><td colSpan={5} className="px-4 py-8 text-center text-gray-400">No students in this batch yet</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </main>
      <PortalFooter />
    </div>
  )
}
