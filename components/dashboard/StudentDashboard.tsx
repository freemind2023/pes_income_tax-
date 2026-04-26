'use client'

import Link from 'next/link'
import { format, formatDistanceToNow, isPast } from 'date-fns'
import { PortalHeader } from '@/components/portal/Header'
import { PortalFooter } from '@/components/portal/Footer'
import { PANCard } from '@/components/portal/PANCard'
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer
} from 'recharts'
import {
  Bell, BookOpen, Calendar, CheckCircle, Clock, FileText,
  TrendingUp, AlertCircle
} from 'lucide-react'

interface Props {
  profile: any
  assignments: any[]
  submissions: any[]
  notifications: any[]
}

const STATUS_COLORS: Record<string, string> = {
  pending: 'bg-yellow-100 text-yellow-800',
  in_progress: 'bg-blue-100 text-blue-800',
  submitted: 'bg-purple-100 text-purple-800',
  reviewed: 'bg-green-100 text-green-800',
}

const DIFFICULTY_COLORS: Record<string, string> = {
  beginner: 'bg-green-100 text-green-700',
  intermediate: 'bg-yellow-100 text-yellow-700',
  advanced: 'bg-red-100 text-red-700',
}

export function StudentDashboard({ profile, assignments, submissions, notifications }: Props) {
  const pendingCount = assignments.filter(a => {
    const sub = submissions.find(s => s.assignment_id === a.id)
    return !sub || sub.status === 'pending'
  }).length

  const completedCount = submissions.filter(s => s.status === 'reviewed').length
  const inProgressCount = submissions.filter(s => s.status === 'in_progress').length
  const avgScore = submissions.filter(s => s.score != null).reduce((acc, s, _, arr) =>
    acc + s.score / arr.length, 0)

  const scoreHistory = submissions
    .filter(s => s.score != null)
    .slice(0, 8)
    .reverse()
    .map((s, i) => ({ name: `Task ${i + 1}`, score: s.score }))

  return (
    <div className="min-h-screen bg-[#F5F5F5] flex flex-col">
      <PortalHeader userRole="student" userName={profile?.full_name} />

      <main className="flex-1 max-w-7xl mx-auto px-4 py-6 w-full">
        {/* Welcome banner */}
        <div className="bg-gradient-to-r from-[#003366] to-[#0066CC] text-white rounded-lg p-5 mb-6 flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold">Welcome back, {profile?.full_name?.split(' ')[0]}!</h2>
            <p className="text-blue-200 text-sm mt-1">Assessment Year 2024-25 | Practice e-Filing Portal</p>
          </div>
          <Link
            href="/assignments"
            className="bg-[#FF6600] hover:bg-orange-500 px-4 py-2 rounded text-sm font-medium transition-colors hidden sm:block"
          >
            File a Return →
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left column */}
          <div className="lg:col-span-2 space-y-6">
            {/* Stats cards */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <StatCard icon={<FileText size={20} />} label="Pending" value={pendingCount} color="text-yellow-600" bg="bg-yellow-50" />
              <StatCard icon={<Clock size={20} />} label="In Progress" value={inProgressCount} color="text-blue-600" bg="bg-blue-50" />
              <StatCard icon={<CheckCircle size={20} />} label="Completed" value={completedCount} color="text-green-600" bg="bg-green-50" />
              <StatCard icon={<TrendingUp size={20} />} label="Avg Score" value={avgScore ? `${avgScore.toFixed(0)}%` : 'N/A'} color="text-purple-600" bg="bg-purple-50" />
            </div>

            {/* Assignments */}
            <div className="bg-white rounded-lg shadow-sm border">
              <div className="flex items-center justify-between p-4 border-b">
                <h3 className="font-bold text-[#003366] flex items-center gap-2">
                  <BookOpen size={18} /> My Assignments
                </h3>
                <Link href="/assignments" className="text-sm text-[#0066CC] hover:underline">View All</Link>
              </div>
              <div className="divide-y">
                {assignments.slice(0, 5).map(assignment => {
                  const submission = submissions.find(s => s.assignment_id === assignment.id)
                  const isOverdue = assignment.due_date && isPast(new Date(assignment.due_date)) && submission?.status !== 'submitted' && submission?.status !== 'reviewed'
                  return (
                    <div key={assignment.id} className="p-4 hover:bg-gray-50 transition-colors">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-medium text-sm text-gray-800">{assignment.title}</span>
                            <span className={`text-xs px-2 py-0.5 rounded-full ${DIFFICULTY_COLORS[assignment.difficulty]}`}>
                              {assignment.difficulty}
                            </span>
                            {isOverdue && (
                              <span className="text-xs text-red-600 flex items-center gap-0.5">
                                <AlertCircle size={12} /> Overdue
                              </span>
                            )}
                          </div>
                          <div className="flex items-center gap-3 mt-1 text-xs text-gray-500">
                            <span>AY {assignment.assessment_year}</span>
                            {assignment.due_date && (
                              <span className="flex items-center gap-1">
                                <Calendar size={11} />
                                Due {format(new Date(assignment.due_date), 'dd MMM yyyy')}
                              </span>
                            )}
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          {submission && (
                            <span className={`text-xs px-2 py-0.5 rounded-full ${STATUS_COLORS[submission.status]}`}>
                              {submission.status.replace('_', ' ')}
                            </span>
                          )}
                          <Link
                            href={submission ? `/itr/${submission.id}/review` : `/itr/new/${assignment.id}`}
                            className="text-xs bg-[#003366] text-white px-3 py-1 rounded hover:bg-blue-900 transition-colors"
                          >
                            {submission ? 'View' : 'Start'}
                          </Link>
                        </div>
                      </div>
                      {submission?.score != null && (
                        <div className="mt-2">
                          <div className="flex items-center justify-between text-xs text-gray-600 mb-1">
                            <span>Score</span>
                            <span className="font-medium">{submission.score}/{assignment.max_score}</span>
                          </div>
                          <div className="h-1.5 bg-gray-200 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-green-500 rounded-full"
                              style={{ width: `${(submission.score / assignment.max_score) * 100}%` }}
                            />
                          </div>
                        </div>
                      )}
                    </div>
                  )
                })}
                {assignments.length === 0 && (
                  <div className="p-8 text-center text-gray-500 text-sm">
                    No assignments yet. Ask your mentor to assign tasks.
                  </div>
                )}
              </div>
            </div>

            {/* Score trend chart */}
            {scoreHistory.length > 1 && (
              <div className="bg-white rounded-lg shadow-sm border p-4">
                <h3 className="font-bold text-[#003366] mb-4 flex items-center gap-2">
                  <TrendingUp size={18} /> Performance Trend
                </h3>
                <ResponsiveContainer width="100%" height={200}>
                  <LineChart data={scoreHistory}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                    <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                    <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} />
                    <Tooltip />
                    <Line type="monotone" dataKey="score" stroke="#003366" strokeWidth={2} dot={{ fill: '#FF6600' }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>

          {/* Right column */}
          <div className="space-y-6">
            {/* PAN Card */}
            {profile?.pan_number && (
              <div>
                <h3 className="font-bold text-[#003366] mb-3 text-sm">My PAN (Simulated)</h3>
                <PANCard
                  pan={profile.pan_number}
                  name={profile.full_name}
                  dob={profile.date_of_birth
                    ? format(new Date(profile.date_of_birth), 'dd/MM/yyyy')
                    : 'N/A'}
                />
              </div>
            )}

            {/* Notifications */}
            <div className="bg-white rounded-lg shadow-sm border">
              <div className="flex items-center justify-between p-4 border-b">
                <h3 className="font-bold text-[#003366] text-sm flex items-center gap-2">
                  <Bell size={16} /> Notifications
                  {notifications.length > 0 && (
                    <span className="bg-red-500 text-white text-xs rounded-full px-1.5 py-0.5">
                      {notifications.length}
                    </span>
                  )}
                </h3>
              </div>
              <div className="divide-y max-h-64 overflow-y-auto">
                {notifications.map(n => (
                  <div key={n.id} className="p-3 hover:bg-gray-50">
                    <p className="text-sm font-medium text-gray-800">{n.title}</p>
                    <p className="text-xs text-gray-500 mt-0.5">{n.message}</p>
                    <p className="text-xs text-gray-400 mt-1">
                      {formatDistanceToNow(new Date(n.created_at), { addSuffix: true })}
                    </p>
                  </div>
                ))}
                {notifications.length === 0 && (
                  <div className="p-4 text-center text-gray-400 text-xs">No new notifications</div>
                )}
              </div>
            </div>

            {/* Quick links */}
            <div className="bg-white rounded-lg shadow-sm border p-4">
              <h3 className="font-bold text-[#003366] text-sm mb-3">Quick Links</h3>
              <div className="space-y-2">
                <QuickLink href="/assignments" label="View All Assignments" />
                <QuickLink href="/history" label="My Filing History" />
                <QuickLink href="/tax-calculator" label="Tax Calculator" />
                <QuickLink href="/profile" label="Update Profile" />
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

function QuickLink({ href, label }: { href: string; label: string }) {
  return (
    <Link href={href} className="flex items-center justify-between p-2 hover:bg-gray-50 rounded text-sm text-[#003366] hover:text-[#0066CC] transition-colors">
      <span>{label}</span>
      <span>→</span>
    </Link>
  )
}
