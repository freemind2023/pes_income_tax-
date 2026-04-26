'use client'

import Link from 'next/link'
import { formatDistanceToNow } from 'date-fns'
import { PortalHeader } from '@/components/portal/Header'
import { PortalFooter } from '@/components/portal/Footer'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend
} from 'recharts'
import { BookOpen, ClipboardCheck, Plus, Users, TrendingUp, Clock } from 'lucide-react'

interface Props {
  profile: any
  batches: any[]
  assignments: any[]
  submissions: any[]
}

const PIE_COLORS = ['#FFA500', '#0066CC', '#8B5CF6', '#008000']

export function MentorDashboard({ profile, batches, assignments, submissions }: Props) {
  const pendingReview = submissions.filter(s => s.status === 'submitted').length
  const totalStudents = batches.reduce((acc, b) => acc + (b.profiles?.length || 0), 0)

  const statusData = [
    { name: 'Pending', value: submissions.filter(s => s.status === 'pending').length },
    { name: 'In Progress', value: submissions.filter(s => s.status === 'in_progress').length },
    { name: 'Submitted', value: submissions.filter(s => s.status === 'submitted').length },
    { name: 'Reviewed', value: submissions.filter(s => s.status === 'reviewed').length },
  ].filter(d => d.value > 0)

  const batchScores = batches.map(b => {
    const batchStudentIds = (b.profiles || []).map((p: any) => p.id)
    const batchSubmissions = submissions.filter(s =>
      batchStudentIds.includes(s.student_id) && s.score != null
    )
    const avg = batchSubmissions.length > 0
      ? batchSubmissions.reduce((acc, s) => acc + s.score, 0) / batchSubmissions.length
      : 0
    return { name: b.name, avg: Math.round(avg) }
  })

  return (
    <div className="min-h-screen bg-[#F5F5F5] flex flex-col">
      <PortalHeader userRole="mentor" userName={profile?.full_name} />

      <main className="flex-1 max-w-7xl mx-auto px-4 py-6 w-full">
        {/* Welcome banner */}
        <div className="bg-gradient-to-r from-[#003366] to-[#0066CC] text-white rounded-lg p-5 mb-6 flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold">Mentor Dashboard — {profile?.full_name}</h2>
            <p className="text-blue-200 text-sm mt-1">Manage batches, assignments and track student progress</p>
          </div>
          <Link
            href="/assignments/create"
            className="bg-[#FF6600] hover:bg-orange-500 px-4 py-2 rounded text-sm font-medium transition-colors hidden sm:flex items-center gap-2"
          >
            <Plus size={16} /> New Assignment
          </Link>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
          <StatCard icon={<Users size={20} />} label="Total Students" value={totalStudents} color="text-blue-600" bg="bg-blue-50" />
          <StatCard icon={<BookOpen size={20} />} label="Active Batches" value={batches.length} color="text-purple-600" bg="bg-purple-50" />
          <StatCard icon={<ClipboardCheck size={20} />} label="Pending Reviews" value={pendingReview} color="text-orange-600" bg="bg-orange-50" />
          <StatCard icon={<TrendingUp size={20} />} label="Assignments" value={assignments.length} color="text-green-600" bg="bg-green-50" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left */}
          <div className="lg:col-span-2 space-y-6">
            {/* Pending reviews */}
            <div className="bg-white rounded-lg shadow-sm border">
              <div className="flex items-center justify-between p-4 border-b">
                <h3 className="font-bold text-[#003366] flex items-center gap-2">
                  <ClipboardCheck size={18} /> Submissions Awaiting Review
                </h3>
                <span className="text-xs bg-orange-100 text-orange-700 px-2 py-1 rounded-full">
                  {pendingReview} pending
                </span>
              </div>
              <div className="divide-y max-h-64 overflow-y-auto">
                {submissions.filter(s => s.status === 'submitted').slice(0, 6).map(s => (
                  <div key={s.id} className="p-4 hover:bg-gray-50 flex items-center justify-between">
                    <div>
                      <p className="font-medium text-sm text-gray-800">{s.profiles?.full_name}</p>
                      <p className="text-xs text-gray-500">{s.assignments?.title}</p>
                      <p className="text-xs text-gray-400">
                        {s.submitted_at && formatDistanceToNow(new Date(s.submitted_at), { addSuffix: true })}
                      </p>
                    </div>
                    <Link
                      href={`/assignments/${s.assignment_id}/review?submission=${s.id}`}
                      className="text-xs bg-[#FF6600] text-white px-3 py-1.5 rounded hover:bg-orange-600 transition-colors"
                    >
                      Review
                    </Link>
                  </div>
                ))}
                {pendingReview === 0 && (
                  <div className="p-6 text-center text-gray-400 text-sm">No submissions awaiting review</div>
                )}
              </div>
            </div>

            {/* Batch performance chart */}
            {batchScores.length > 0 && (
              <div className="bg-white rounded-lg shadow-sm border p-4">
                <h3 className="font-bold text-[#003366] mb-4">Batch-wise Average Scores</h3>
                <ResponsiveContainer width="100%" height={200}>
                  <BarChart data={batchScores}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                    <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                    <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} />
                    <Tooltip />
                    <Bar dataKey="avg" fill="#003366" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}

            {/* Recent assignments */}
            <div className="bg-white rounded-lg shadow-sm border">
              <div className="flex items-center justify-between p-4 border-b">
                <h3 className="font-bold text-[#003366] flex items-center gap-2">
                  <BookOpen size={18} /> Recent Assignments
                </h3>
                <Link href="/assignments/create" className="text-sm text-[#0066CC] hover:underline">+ Create</Link>
              </div>
              <div className="divide-y">
                {assignments.slice(0, 5).map(a => (
                  <div key={a.id} className="p-4 hover:bg-gray-50 flex items-center justify-between">
                    <div>
                      <p className="font-medium text-sm">{a.title}</p>
                      <p className="text-xs text-gray-500">AY {a.assessment_year} · {a.difficulty}</p>
                    </div>
                    <Link
                      href={`/assignments/${a.id}/review`}
                      className="text-xs text-[#0066CC] hover:underline"
                    >
                      View Submissions
                    </Link>
                  </div>
                ))}
                {assignments.length === 0 && (
                  <div className="p-6 text-center text-gray-400 text-sm">No assignments created yet</div>
                )}
              </div>
            </div>
          </div>

          {/* Right */}
          <div className="space-y-6">
            {/* Submission status donut */}
            {statusData.length > 0 && (
              <div className="bg-white rounded-lg shadow-sm border p-4">
                <h3 className="font-bold text-[#003366] text-sm mb-3">Submission Status</h3>
                <ResponsiveContainer width="100%" height={200}>
                  <PieChart>
                    <Pie data={statusData} cx="50%" cy="50%" innerRadius={50} outerRadius={80} dataKey="value">
                      {statusData.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
                    </Pie>
                    <Legend iconSize={10} wrapperStyle={{ fontSize: 11 }} />
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            )}

            {/* Batches */}
            <div className="bg-white rounded-lg shadow-sm border">
              <div className="flex items-center justify-between p-4 border-b">
                <h3 className="font-bold text-[#003366] text-sm flex items-center gap-2">
                  <Users size={16} /> My Batches
                </h3>
                <Link href="/batches" className="text-xs text-[#0066CC] hover:underline">Manage</Link>
              </div>
              <div className="divide-y">
                {batches.map(b => (
                  <Link key={b.id} href={`/batches/${b.id}`} className="p-3 hover:bg-gray-50 flex items-center justify-between block">
                    <div>
                      <p className="font-medium text-sm">{b.name}</p>
                      <p className="text-xs text-gray-500">{b.profiles?.length || 0} students</p>
                    </div>
                    <span className="text-xs text-gray-400">→</span>
                  </Link>
                ))}
                {batches.length === 0 && (
                  <div className="p-4 text-center text-gray-400 text-xs">No batches yet</div>
                )}
              </div>
            </div>

            {/* Quick actions */}
            <div className="bg-white rounded-lg shadow-sm border p-4">
              <h3 className="font-bold text-[#003366] text-sm mb-3">Quick Actions</h3>
              <div className="space-y-2">
                <ActionLink href="/assignments/create" label="Create Assignment" icon={<Plus size={14} />} />
                <ActionLink href="/batches" label="Manage Batches" icon={<Users size={14} />} />
                <ActionLink href="/students" label="View All Students" icon={<BookOpen size={14} />} />
              </div>
            </div>
          </div>
        </div>
      </main>

      <PortalFooter />
    </div>
  )
}

function StatCard({ icon, label, value, color, bg }: any) {
  return (
    <div className={`${bg} rounded-lg p-4 flex items-center gap-3`}>
      <div className={color}>{icon}</div>
      <div>
        <div className={`text-xl font-bold ${color}`}>{value}</div>
        <div className="text-xs text-gray-600">{label}</div>
      </div>
    </div>
  )
}

function ActionLink({ href, label, icon }: { href: string; label: string; icon: React.ReactNode }) {
  return (
    <Link href={href} className="flex items-center gap-2 p-2 hover:bg-gray-50 rounded text-sm text-[#003366] hover:text-[#0066CC] transition-colors">
      {icon} <span>{label}</span>
    </Link>
  )
}
