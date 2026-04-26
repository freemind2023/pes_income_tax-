export const dynamic = 'force-dynamic'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'
import { PortalHeader } from '@/components/portal/Header'
import { PortalFooter } from '@/components/portal/Footer'

export default async function StudentsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/auth/login')

  const { data: profile } = await supabase.from('profiles').select('*').eq('id', user.id).single()
  if (profile?.role !== 'mentor' && profile?.role !== 'admin') redirect('/dashboard/student')

  const { data: batches } = await supabase.from('batches').select('id').eq('mentor_id', user.id)
  const batchIds = batches?.map(b => b.id) || []

  const { data: students } = batchIds.length > 0
    ? await supabase.from('profiles')
        .select('*, batches(name), submissions(score, status)')
        .in('batch_id', batchIds)
        .eq('role', 'student')
        .order('full_name')
    : { data: [] }

  return (
    <div className="min-h-screen bg-[#F5F5F5] flex flex-col">
      <PortalHeader userRole="mentor" userName={profile?.full_name} />
      <main className="flex-1 max-w-4xl mx-auto px-4 py-6 w-full">
        <h1 className="text-2xl font-bold text-[#003366] mb-6">All Students</h1>
        <div className="bg-white rounded-lg border shadow-sm overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-[#003366] text-white text-xs">
                <th className="text-left px-4 py-3">Name</th>
                <th className="text-left px-4 py-3 hidden sm:table-cell">PAN</th>
                <th className="text-left px-4 py-3 hidden md:table-cell">Batch</th>
                <th className="text-right px-4 py-3">Submissions</th>
                <th className="text-right px-4 py-3">Avg Score</th>
                <th className="px-4 py-3"></th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {students?.map(s => {
                const reviewed = s.submissions?.filter((sub: any) => sub.status === 'reviewed' && sub.score != null) || []
                const avg = reviewed.length ? reviewed.reduce((acc: number, sub: any) => acc + sub.score, 0) / reviewed.length : null
                return (
                  <tr key={s.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 font-medium">{s.full_name}</td>
                    <td className="px-4 py-3 hidden sm:table-cell text-gray-500 font-mono text-xs">{s.pan_number}</td>
                    <td className="px-4 py-3 hidden md:table-cell text-gray-500">{(s.batches as any)?.name}</td>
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
              {!students?.length && (
                <tr><td colSpan={6} className="px-4 py-8 text-center text-gray-400">No students found</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </main>
      <PortalFooter />
    </div>
  )
}
