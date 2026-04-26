export const dynamic = 'force-dynamic'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'
import { format } from 'date-fns'

interface Props {
  params: Promise<{ id: string }>
}

export default async function ITRReviewPage({ params }: Props) {
  const { id } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/auth/login')

  const { data: submission } = await supabase
    .from('submissions')
    .select('*, assignments(*), profiles(full_name, pan_number)')
    .eq('id', id)
    .single()

  if (!submission) redirect('/assignments')

  const tax = submission.tax_computed || {}
  const form = submission.form_data || {}

  return (
    <div className="min-h-screen bg-[#F5F5F5] p-6">
      <div className="max-w-3xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-[#003366]">ITR Review</h1>
            <p className="text-gray-500 text-sm">{submission.assignments?.title}</p>
          </div>
          <div className="flex gap-3">
            <Link href="/assignments" className="px-4 py-2 border border-gray-300 rounded text-sm hover:bg-gray-50">
              ← Back
            </Link>
            {submission.status === 'submitted' && (
              <Link href={`/itr/${id}/receipt`} className="px-4 py-2 bg-[#003366] text-white rounded text-sm hover:bg-blue-900">
                View Receipt
              </Link>
            )}
          </div>
        </div>

        {/* Status */}
        <div className={`rounded-lg p-4 border ${
          submission.status === 'reviewed' ? 'bg-green-50 border-green-300' :
          submission.status === 'submitted' ? 'bg-blue-50 border-blue-300' :
          'bg-yellow-50 border-yellow-300'
        }`}>
          <div className="flex items-center justify-between">
            <div>
              <span className="font-bold capitalize">{submission.status.replace('_', ' ')}</span>
              {submission.score != null && (
                <span className="ml-3 text-lg font-bold text-[#003366]">
                  Score: {submission.score}/{submission.assignments?.max_score}
                </span>
              )}
            </div>
            {submission.submitted_at && (
              <span className="text-xs text-gray-500">
                Filed: {format(new Date(submission.submitted_at), 'dd MMM yyyy')}
              </span>
            )}
          </div>
          {submission.mentor_feedback && (
            <div className="mt-3 bg-white rounded p-3 text-sm">
              <strong>Mentor Feedback:</strong> {submission.mentor_feedback}
            </div>
          )}
        </div>

        {/* Tax summary */}
        {Object.keys(tax).length > 0 && (
          <div className="bg-white rounded-lg shadow-sm border p-4">
            <h2 className="font-bold text-[#003366] mb-3">Tax Computation Summary</h2>
            <table className="w-full text-sm">
              <tbody className="divide-y">
                <Row label="Gross Total Income" value={`₹${(tax.gross_total_income || 0).toLocaleString('en-IN')}`} />
                <Row label="Total Deductions" value={`-₹${(tax.total_deductions || 0).toLocaleString('en-IN')}`} />
                <Row label="Taxable Income" value={`₹${(tax.taxable_income || 0).toLocaleString('en-IN')}`} bold />
                <Row label="Old Regime Tax" value={`₹${(tax.old_regime?.total_tax || 0).toLocaleString('en-IN')}`} />
                <Row label="New Regime Tax" value={`₹${(tax.new_regime?.total_tax || 0).toLocaleString('en-IN')}`} />
                <Row label="Recommended Regime" value={tax.recommended_regime?.toUpperCase()} />
                <Row label="TDS / Tax Paid" value={`₹${(tax.tds_deducted || 0).toLocaleString('en-IN')}`} />
                <Row
                  label={tax.refund_due > 0 ? 'Refund Due' : 'Net Tax Payable'}
                  value={`₹${Math.max(tax.net_payable || 0, tax.refund_due || 0).toLocaleString('en-IN')}`}
                  bold
                  color={tax.refund_due > 0 ? 'text-green-600' : 'text-red-600'}
                />
              </tbody>
            </table>
          </div>
        )}

        {/* Personal info */}
        {form.full_name && (
          <div className="bg-white rounded-lg shadow-sm border p-4">
            <h2 className="font-bold text-[#003366] mb-3">Personal Information</h2>
            <div className="grid grid-cols-2 gap-3 text-sm">
              <Info label="Name" value={form.full_name} />
              <Info label="PAN" value={form.pan} />
              <Info label="Date of Birth" value={form.date_of_birth} />
              <Info label="Aadhaar" value={form.aadhaar ? '****' + form.aadhaar.slice(-4) : ''} />
              <Info label="ITR Form" value={form.itr_type} />
              <Info label="Filing Section" value={form.filing_section} />
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

function Row({ label, value, bold, color }: { label: string; value?: string; bold?: boolean; color?: string }) {
  return (
    <tr>
      <td className="py-2 text-gray-600">{label}</td>
      <td className={`py-2 text-right ${bold ? 'font-bold' : ''} ${color || ''}`}>{value}</td>
    </tr>
  )
}

function Info({ label, value }: { label: string; value?: string }) {
  return (
    <div>
      <div className="text-xs text-gray-500">{label}</div>
      <div className="font-medium">{value || '—'}</div>
    </div>
  )
}
