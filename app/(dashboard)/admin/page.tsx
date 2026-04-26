export const dynamic = 'force-dynamic'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'
import { PortalHeader } from '@/components/portal/Header'
import { PortalFooter } from '@/components/portal/Footer'

export default async function AdminDashboardPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/auth/login')

  const { data: profile } = await supabase.from('profiles').select('*').eq('id', user.id).single()
  if (profile?.role !== 'admin') redirect('/dashboard/student')

  const { count: studentCount } = await supabase.from('profiles').select('*', { count: 'exact', head: true }).eq('role', 'student')
  const { count: mentorCount } = await supabase.from('profiles').select('*', { count: 'exact', head: true }).eq('role', 'mentor')
  const { count: submissionCount } = await supabase.from('submissions').select('*', { count: 'exact', head: true })
  const { count: assignmentCount } = await supabase.from('assignments').select('*', { count: 'exact', head: true })

  const { data: recentMentors } = await supabase
    .from('profiles')
    .select('*')
    .eq('role', 'mentor')
    .order('created_at', { ascending: false })
    .limit(10)

  return (
    <div className="min-h-screen bg-[#F5F5F5] flex flex-col">
      <PortalHeader userRole="admin" userName={profile?.full_name} />
      <main className="flex-1 max-w-5xl mx-auto px-4 py-6 w-full">
        <h1 className="text-2xl font-bold text-[#003366] mb-6">Admin Dashboard</h1>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {[
            { label: 'Students', value: studentCount || 0, color: 'text-blue-600', bg: 'bg-blue-50' },
            { label: 'Mentors', value: mentorCount || 0, color: 'text-purple-600', bg: 'bg-purple-50' },
            { label: 'Assignments', value: assignmentCount || 0, color: 'text-orange-600', bg: 'bg-orange-50' },
            { label: 'Submissions', value: submissionCount || 0, color: 'text-green-600', bg: 'bg-green-50' },
          ].map(s => (
            <div key={s.label} className={`${s.bg} rounded-lg p-5`}>
              <div className={`text-3xl font-bold ${s.color}`}>{s.value}</div>
              <div className="text-sm text-gray-600 mt-1">{s.label}</div>
            </div>
          ))}
        </div>

        {/* Mentors list */}
        <div className="bg-white rounded-lg border shadow-sm overflow-hidden">
          <div className="flex items-center justify-between bg-[#003366] text-white px-4 py-2">
            <span className="text-sm font-semibold">Mentors</span>
            <Link href="/admin/users" className="text-xs text-blue-300 hover:underline">View All Users</Link>
          </div>
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50 text-xs text-gray-600 border-b">
                <th className="text-left px-4 py-2">Name</th>
                <th className="text-left px-4 py-2 hidden sm:table-cell">Email</th>
                <th className="text-left px-4 py-2 hidden md:table-cell">PAN</th>
                <th className="text-left px-4 py-2">Joined</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {recentMentors?.map(m => (
                <tr key={m.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 font-medium">{m.full_name}</td>
                  <td className="px-4 py-3 hidden sm:table-cell text-gray-500">{m.pan_number}</td>
                  <td className="px-4 py-3 hidden md:table-cell text-gray-500 font-mono text-xs">{m.pan_number}</td>
                  <td className="px-4 py-3 text-gray-500 text-xs">{new Date(m.created_at).toLocaleDateString('en-IN')}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </main>
      <PortalFooter />
    </div>
  )
}
