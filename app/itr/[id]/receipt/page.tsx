export const dynamic = 'force-dynamic'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { format } from 'date-fns'

interface Props {
  params: Promise<{ id: string }>
}

export default async function ITRReceiptPage({ params }: Props) {
  const { id } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/auth/login')

  const { data: submission } = await supabase
    .from('submissions')
    .select('*, assignments(title, assessment_year, itr_type)')
    .eq('id', id)
    .single()

  if (!submission) redirect('/assignments')

  const { data: profile } = await supabase.from('profiles').select('*').eq('id', user.id).single()

  const ackNo = submission.form_data?.ack_number || 'N/A'
  const filedAt = submission.submitted_at
    ? format(new Date(submission.submitted_at), 'dd/MM/yyyy HH:mm:ss')
    : 'N/A'
  const itrType = submission.form_data?.itr_type || 'ITR-1'
  const taxResult = submission.tax_computed || {}

  return (
    <div className="min-h-screen bg-[#F5F5F5] p-6">
      <div className="max-w-2xl mx-auto">
        {/* Action buttons */}
        <div className="flex gap-3 mb-4 no-print">
          <a href="/assignments" className="px-4 py-2 border border-gray-300 rounded text-sm hover:bg-gray-50">
            ← Back to Assignments
          </a>
          <button
            onClick={() => window.print()}
            className="px-4 py-2 bg-[#003366] text-white rounded text-sm hover:bg-blue-900"
          >
            Print / Save PDF
          </button>
        </div>

        {/* ITR-V Receipt */}
        <div className="bg-white border-2 border-gray-800 p-6 rounded font-mono text-sm print-area">
          {/* Header */}
          <div className="text-center border-b-2 border-gray-800 pb-4 mb-4">
            <div className="text-lg font-bold uppercase">INCOME TAX DEPARTMENT</div>
            <div className="text-base font-semibold">Government of India</div>
            <div className="mt-2 text-xl font-bold">ITR-V — ACKNOWLEDGEMENT</div>
            <div className="text-sm text-gray-600">(Simulation — For Educational Use Only)</div>
          </div>

          {/* Reference box */}
          <div className="border border-gray-400 p-3 mb-4 bg-yellow-50">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-xs text-gray-600">Acknowledgement Number</div>
                <div className="text-2xl font-bold tracking-widest text-[#003366]">{ackNo}</div>
              </div>
              <div className="text-right">
                <div className="text-xs text-gray-600">Date of e-Filing</div>
                <div className="font-bold">{filedAt}</div>
              </div>
            </div>
          </div>

          {/* Details table */}
          <table className="w-full text-sm border-collapse mb-4">
            <tbody>
              <ReceiptRow label="Taxpayer Name" value={profile?.full_name || submission.form_data?.full_name} />
              <ReceiptRow label="Permanent Account Number (PAN)" value={profile?.pan_number || submission.form_data?.pan} />
              <ReceiptRow label="Assessment Year" value={submission.assignments?.assessment_year} />
              <ReceiptRow label="Form Type" value={itrType} />
              <ReceiptRow label="Filing Section" value={submission.form_data?.filing_section || '139(1)'} />
              <ReceiptRow label="e-Verification Mode" value={submission.form_data?.verification_method?.toUpperCase()?.replace('_', ' ') || 'AADHAAR OTP'} />
              <ReceiptRow label="Gross Total Income" value={`₹${(taxResult.gross_total_income || 0).toLocaleString('en-IN')}`} />
              <ReceiptRow label="Total Income (Taxable)" value={`₹${(taxResult.taxable_income || 0).toLocaleString('en-IN')}`} />
              <ReceiptRow
                label="Net Tax Payable / Refund"
                value={taxResult.refund_due > 0
                  ? `Refund: ₹${taxResult.refund_due.toLocaleString('en-IN')}`
                  : `Payable: ₹${(taxResult.net_payable || 0).toLocaleString('en-IN')}`}
              />
            </tbody>
          </table>

          {/* Signature area */}
          <div className="border border-gray-400 p-3 mt-4 grid grid-cols-2 gap-4">
            <div>
              <div className="text-xs text-gray-600 mb-6">Signature of Taxpayer</div>
              <div className="border-b border-gray-400 w-32" />
              <div className="text-xs text-gray-500 mt-1">{profile?.full_name}</div>
            </div>
            <div className="text-right">
              <div className="text-xs text-gray-600">Date</div>
              <div className="font-medium">{filedAt.split(' ')[0]}</div>
            </div>
          </div>

          {/* Footer note */}
          <div className="mt-4 border-t pt-3 text-xs text-gray-500 text-center space-y-1">
            <p>This is a computer-generated acknowledgement. No physical signature required for e-filed returns.</p>
            <p className="font-semibold text-orange-600">SIMULATION ONLY — This is not an official ITR-V document.</p>
          </div>
        </div>
      </div>
    </div>
  )
}

function ReceiptRow({ label, value }: { label: string; value?: string | number }) {
  return (
    <tr className="border border-gray-300">
      <td className="px-3 py-2 font-medium bg-gray-50 w-1/2">{label}</td>
      <td className="px-3 py-2">{value ?? '—'}</td>
    </tr>
  )
}
