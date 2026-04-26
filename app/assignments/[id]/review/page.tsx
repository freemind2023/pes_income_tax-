'use client'

import { useEffect, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { PortalHeader } from '@/components/portal/Header'
import { PortalFooter } from '@/components/portal/Footer'

interface Props {
  params: { id: string }
}

export default function MentorReviewPage({ params }: Props) {
  const [submissions, setSubmissions] = useState<any[]>([])
  const [selected, setSelected] = useState<any>(null)
  const [score, setScore] = useState('')
  const [feedback, setFeedback] = useState('')
  const [saving, setSaving] = useState(false)
  const [profile, setProfile] = useState<any>(null)
  const searchParams = useSearchParams()
  const router = useRouter()
  const supabase = createClient()

  useEffect(() => {
    async function load() {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return
      const { data: prof } = await supabase.from('profiles').select('*').eq('id', user.id).single()
      setProfile(prof)

      const { data: subs } = await supabase
        .from('submissions')
        .select('*, profiles(full_name, pan_number), assignments(title, max_score, assessment_year)')
        .eq('assignment_id', params.id)
        .order('submitted_at', { ascending: false })
      setSubmissions(subs || [])

      const subId = searchParams.get('submission')
      if (subId && subs) {
        const sub = subs.find(s => s.id === subId)
        if (sub) { setSelected(sub); setScore(sub.score?.toString() || ''); setFeedback(sub.mentor_feedback || '') }
      }
    }
    load()
  }, [])

  async function saveReview() {
    if (!selected) return
    setSaving(true)
    await supabase.from('submissions').update({
      score: parseInt(score) || 0,
      mentor_feedback: feedback,
      status: 'reviewed',
      reviewed_at: new Date().toISOString(),
    }).eq('id', selected.id)

    // Send notification
    await supabase.from('notifications').insert({
      user_id: selected.student_id,
      title: 'Assignment Reviewed!',
      message: `Your submission for "${selected.assignments?.title}" has been reviewed. Score: ${score}/${selected.assignments?.max_score}`,
    })

    setSaving(false)
    router.push('/dashboard/mentor')
  }

  return (
    <div className="min-h-screen bg-[#F5F5F5] flex flex-col">
      <PortalHeader userRole="mentor" userName={profile?.full_name} />
      <main className="flex-1 max-w-5xl mx-auto px-4 py-6 w-full">
        <h1 className="text-2xl font-bold text-[#003366] mb-6">Review Submissions</h1>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Submissions list */}
          <div className="bg-white rounded-lg border shadow-sm">
            <div className="bg-[#003366] text-white px-4 py-2 text-sm font-semibold">
              Submissions ({submissions.length})
            </div>
            <div className="divide-y">
              {submissions.map(s => (
                <button
                  key={s.id}
                  onClick={() => { setSelected(s); setScore(s.score?.toString() || ''); setFeedback(s.mentor_feedback || '') }}
                  className={`w-full text-left p-3 hover:bg-gray-50 transition-colors ${selected?.id === s.id ? 'bg-blue-50 border-l-2 border-[#003366]' : ''}`}
                >
                  <p className="font-medium text-sm">{s.profiles?.full_name}</p>
                  <p className="text-xs text-gray-500">{s.assignments?.title}</p>
                  <span className={`text-xs px-1.5 py-0.5 rounded mt-1 inline-block ${
                    s.status === 'reviewed' ? 'bg-green-100 text-green-700' :
                    s.status === 'submitted' ? 'bg-blue-100 text-blue-700' :
                    'bg-gray-100 text-gray-600'
                  }`}>{s.status.replace('_', ' ')}</span>
                </button>
              ))}
              {submissions.length === 0 && (
                <div className="p-6 text-center text-gray-400 text-sm">No submissions yet</div>
              )}
            </div>
          </div>

          {/* Review panel */}
          <div className="lg:col-span-2 space-y-4">
            {selected ? (
              <>
                <div className="bg-white rounded-lg border shadow-sm p-4">
                  <h2 className="font-bold text-[#003366] mb-3">
                    {selected.profiles?.full_name} — {selected.assignments?.title}
                  </h2>
                  {/* Tax summary */}
                  {selected.tax_computed && (
                    <div className="text-sm space-y-1 mb-4">
                      <div className="flex justify-between border-b pb-1 mb-2">
                        <span className="font-semibold text-gray-700">Tax Computation</span>
                      </div>
                      {[
                        ['Gross Total Income', `₹${(selected.tax_computed.gross_total_income || 0).toLocaleString('en-IN')}`],
                        ['Total Deductions', `₹${(selected.tax_computed.total_deductions || 0).toLocaleString('en-IN')}`],
                        ['Taxable Income', `₹${(selected.tax_computed.taxable_income || 0).toLocaleString('en-IN')}`],
                        ['Old Regime Tax', `₹${(selected.tax_computed.old_regime?.total_tax || 0).toLocaleString('en-IN')}`],
                        ['New Regime Tax', `₹${(selected.tax_computed.new_regime?.total_tax || 0).toLocaleString('en-IN')}`],
                        ['Recommended', selected.tax_computed.recommended_regime?.toUpperCase()],
                        ['TDS Paid', `₹${(selected.tax_computed.tds_deducted || 0).toLocaleString('en-IN')}`],
                        ['Net Payable/Refund', selected.tax_computed.refund_due > 0
                          ? `Refund ₹${selected.tax_computed.refund_due.toLocaleString('en-IN')}`
                          : `Payable ₹${(selected.tax_computed.net_payable || 0).toLocaleString('en-IN')}`
                        ],
                      ].map(([l, v]) => (
                        <div key={l} className="flex justify-between">
                          <span className="text-gray-600">{l}</span>
                          <span className="font-medium">{v}</span>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Score & Feedback */}
                  <div className="space-y-3 border-t pt-3">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Score (out of {selected.assignments?.max_score})
                      </label>
                      <input
                        type="number"
                        value={score}
                        onChange={e => setScore(e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded text-sm"
                        max={selected.assignments?.max_score}
                        min={0}
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Mentor Feedback</label>
                      <textarea
                        value={feedback}
                        onChange={e => setFeedback(e.target.value)}
                        rows={4}
                        className="w-full px-3 py-2 border border-gray-300 rounded text-sm"
                        placeholder="Write detailed feedback for the student..."
                      />
                    </div>
                    <button
                      onClick={saveReview}
                      disabled={saving}
                      className="w-full bg-[#008000] hover:bg-green-700 text-white py-2.5 rounded font-medium text-sm disabled:opacity-50"
                    >
                      {saving ? 'Saving...' : '✓ Save Review & Notify Student'}
                    </button>
                  </div>
                </div>
              </>
            ) : (
              <div className="bg-white rounded-lg border shadow-sm p-12 text-center text-gray-400">
                Select a submission from the left to review
              </div>
            )}
          </div>
        </div>
      </main>
      <PortalFooter />
    </div>
  )
}
