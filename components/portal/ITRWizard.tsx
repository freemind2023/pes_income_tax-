'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { PortalHeader } from '@/components/portal/Header'
import { PortalFooter } from '@/components/portal/Footer'
import { FormStepper } from '@/components/portal/FormStepper'
import { TaxSummaryTable } from '@/components/portal/TaxSummaryTable'
import { createClient } from '@/lib/supabase/client'
import { computeFullTax } from '@/lib/taxEngine'
import { generateAcknowledgementNumber } from '@/lib/ackNumberGenerator'
import { useRouter } from 'next/navigation'
import { format } from 'date-fns'
import { AlertCircle, ChevronLeft, ChevronRight, CheckCircle } from 'lucide-react'

interface Props {
  profile: any
  assignment: any
  submission: any
}

const STATES = ['Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh', 'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jharkhand', 'Karnataka', 'Kerala', 'Madhya Pradesh', 'Maharashtra', 'Manipur', 'Meghalaya', 'Mizoram', 'Nagaland', 'Odisha', 'Punjab', 'Rajasthan', 'Sikkim', 'Tamil Nadu', 'Telangana', 'Tripura', 'Uttar Pradesh', 'Uttarakhand', 'West Bengal', 'Delhi', 'Jammu & Kashmir']

const FILING_SECTIONS = [
  '139(1) - Original Return (Filed on time)',
  '139(4) - Belated Return',
  '139(5) - Revised Return',
  '142(1) - Return in response to notice',
]

export function ITRWizard({ profile, assignment, submission }: Props) {
  const [step, setStep] = useState(1)
  const [saving, setSaving] = useState(false)
  const [submitted, setSubmitted] = useState(submission.status === 'submitted' || submission.status === 'reviewed')
  const [ackNumber, setAckNumber] = useState(submission.form_data?.ack_number || '')
  const router = useRouter()
  const supabase = createClient()

  const scenario = assignment.scenario_data || {}
  const dobAge = profile.date_of_birth
    ? Math.floor((Date.now() - new Date(profile.date_of_birth).getTime()) / (365.25 * 24 * 3600 * 1000))
    : 30

  const [formData, setFormData] = useState({
    // Step 1 - Personal Info
    full_name: profile.full_name || scenario.taxpayer_name || '',
    pan: profile.pan_number || '',
    date_of_birth: profile.date_of_birth || '',
    gender: 'male',
    aadhaar: '',
    mobile: profile.phone || '',
    email: '',
    address_flat: '',
    address_street: '',
    address_city: '',
    address_state: '',
    address_pin: '',
    residential_status: scenario.residential_status || 'resident',
    filing_section: '139(1) - Original Return (Filed on time)',
    // Step 2 - ITR Form
    itr_type: 'ITR-1',
    // Step 3 - Income
    employer_name: scenario.salary_income?.employer_name || '',
    tan: scenario.salary_income?.tan || '',
    basic: scenario.salary_income?.basic || 0,
    hra: scenario.salary_income?.hra || 0,
    lta: scenario.salary_income?.lta || 0,
    special_allowance: scenario.salary_income?.special_allowance || 0,
    other_allowance: scenario.salary_income?.other_allowance || 0,
    perquisites: scenario.salary_income?.perquisites || 0,
    exempt_allowances: scenario.salary_income?.exempt_allowances || 0,
    // House property
    hp_type: 'self_occupied',
    hp_annual_value: 0,
    hp_municipal_taxes: 0,
    hp_loan_interest: 0,
    // Other income
    savings_interest: scenario.other_income?.savings_interest || 0,
    fd_interest: scenario.other_income?.fd_interest || 0,
    dividends: scenario.other_income?.dividends || 0,
    family_pension: scenario.other_income?.family_pension || 0,
    // Capital gains
    stcg_equity: 0,
    ltcg_equity: 0,
    // Step 4 - Deductions
    sec_80c: scenario.deductions?.section_80c || 0,
    sec_80d_self: scenario.deductions?.section_80d_self || 0,
    sec_80d_parents: scenario.deductions?.section_80d_parents || 0,
    sec_80e: scenario.deductions?.section_80e || 0,
    sec_80g: scenario.deductions?.section_80g || 0,
    sec_80tta: scenario.deductions?.section_80tta || 0,
    sec_80ccd: scenario.deductions?.section_80ccd || 0,
    // Step 6 - Tax paid
    advance_tax: 0,
    self_assessment_tax: 0,
    tds_salary: scenario.tds_deducted || 0,
    tds_other: 0,
    // Step 7 - Bank
    account_number: '',
    ifsc: '',
    bank_name: '',
    account_type: 'savings',
    // Step 8
    verification_method: 'aadhaar_otp',
    place: '',
  })

  function update(key: string, value: any) {
    setFormData(prev => ({ ...prev, [key]: value }))
  }

  // Computed values
  const grossSalary = formData.basic + formData.hra + formData.lta + formData.special_allowance +
    formData.other_allowance + formData.perquisites - formData.exempt_allowances
  const netSalary = grossSalary - 50000 // standard deduction old regime (shown here)
  const otherIncome = formData.savings_interest + formData.fd_interest + formData.dividends + formData.family_pension
  const grossIncome = Math.max(0, netSalary) + otherIncome
  const totalDeductions = Math.min(formData.sec_80c, 150000) + formData.sec_80d_self +
    formData.sec_80d_parents + formData.sec_80e + formData.sec_80g +
    Math.min(formData.sec_80tta, 10000) + Math.min(formData.sec_80ccd, 50000)
  const totalTDS = formData.tds_salary + formData.tds_other + formData.advance_tax + formData.self_assessment_tax

  const taxResult = computeFullTax({
    salaryIncome: grossSalary,
    housePropertyIncome: 0,
    stcgEquity: formData.stcg_equity,
    ltcgEquity: formData.ltcg_equity,
    otherIncome,
    deductions: totalDeductions,
    tdsDeducted: totalTDS,
    age: dobAge,
  })

  async function saveProgress() {
    setSaving(true)
    await supabase.from('submissions').update({
      status: 'in_progress',
      form_data: { ...formData, step_reached: step },
      tax_computed: taxResult,
    }).eq('id', submission.id)
    setSaving(false)
  }

  async function handleFinalSubmit() {
    setSaving(true)
    const ack = generateAcknowledgementNumber()
    setAckNumber(ack)
    await supabase.from('submissions').update({
      status: 'submitted',
      form_data: { ...formData, ack_number: ack },
      tax_computed: taxResult,
      submitted_at: new Date().toISOString(),
    }).eq('id', submission.id)
    setSubmitted(true)
    setSaving(false)
    router.push(`/itr/${submission.id}/receipt`)
  }

  function nextStep() { setStep(s => Math.min(8, s + 1)); saveProgress() }
  function prevStep() { setStep(s => Math.max(1, s - 1)) }

  if (submitted) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F5F5F5]">
        <div className="bg-white p-8 rounded-lg shadow text-center max-w-md">
          <CheckCircle size={56} className="text-green-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-[#003366]">Return Filed Successfully!</h2>
          <p className="text-gray-600 mt-2">Acknowledgement No: <strong>{ackNumber}</strong></p>
          <a href={`/itr/${submission.id}/receipt`} className="mt-4 block bg-[#003366] text-white px-6 py-2 rounded hover:bg-blue-900">View ITR-V Receipt</a>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#F5F5F5] flex flex-col">
      <PortalHeader userRole="student" userName={profile?.full_name} />
      <FormStepper currentStep={step} onStepClick={setStep} />

      <main className="flex-1 max-w-5xl mx-auto px-4 py-6 w-full">
        {/* Assignment context banner */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 mb-4 text-sm flex items-start gap-2">
          <AlertCircle size={16} className="text-blue-600 mt-0.5 flex-shrink-0" />
          <div>
            <span className="font-medium text-blue-800">Assignment: {assignment.title}</span>
            <span className="text-blue-600 ml-2">· AY {assignment.assessment_year} · {assignment.difficulty}</span>
            {scenario.hints && step > 0 && (
              <p className="text-blue-600 mt-1 text-xs">💡 Hint: {scenario.hints[step - 1] || scenario.hints[0]}</p>
            )}
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border p-6">
          {/* STEP 1: Personal Information */}
          {step === 1 && (
            <StepSection title="Step 1: Personal Information" subtitle="Enter taxpayer personal details as per PAN records">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Field label="Full Name (as per PAN)" required>
                  <input value={formData.full_name} onChange={e => update('full_name', e.target.value)} className={cls} />
                </Field>
                <Field label="PAN" required>
                  <input value={formData.pan} onChange={e => update('pan', e.target.value.toUpperCase())} className={cls} placeholder="ABCDE1234F" />
                </Field>
                <Field label="Date of Birth" required>
                  <input type="date" value={formData.date_of_birth} onChange={e => update('date_of_birth', e.target.value)} className={cls} />
                </Field>
                <Field label="Gender" required>
                  <select value={formData.gender} onChange={e => update('gender', e.target.value)} className={cls}>
                    <option value="male">Male</option>
                    <option value="female">Female</option>
                    <option value="other">Other</option>
                  </select>
                </Field>
                <Field label="Aadhaar Number" required>
                  <input value={formData.aadhaar} onChange={e => update('aadhaar', e.target.value)} className={cls} placeholder="12-digit Aadhaar" maxLength={12} />
                </Field>
                <Field label="Mobile Number" required>
                  <input value={formData.mobile} onChange={e => update('mobile', e.target.value)} className={cls} placeholder="10-digit mobile" />
                </Field>
                <Field label="Email Address" required>
                  <input type="email" value={formData.email} onChange={e => update('email', e.target.value)} className={cls} />
                </Field>
                <Field label="Residential Status" required>
                  <select value={formData.residential_status} onChange={e => update('residential_status', e.target.value)} className={cls}>
                    <option value="resident">Resident</option>
                    <option value="nri">Non-Resident Indian (NRI)</option>
                    <option value="rnor">RNOR</option>
                  </select>
                </Field>
              </div>
              <h4 className="font-semibold text-[#003366] mt-4 mb-3">Current Address</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Field label="Flat / Door No."><input value={formData.address_flat} onChange={e => update('address_flat', e.target.value)} className={cls} /></Field>
                <Field label="Street / Area"><input value={formData.address_street} onChange={e => update('address_street', e.target.value)} className={cls} /></Field>
                <Field label="City / Town"><input value={formData.address_city} onChange={e => update('address_city', e.target.value)} className={cls} /></Field>
                <Field label="State">
                  <select value={formData.address_state} onChange={e => update('address_state', e.target.value)} className={cls}>
                    <option value="">Select State</option>
                    {STATES.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </Field>
                <Field label="PIN Code"><input value={formData.address_pin} onChange={e => update('address_pin', e.target.value)} className={cls} maxLength={6} /></Field>
                <Field label="Country"><input value="India" disabled className={`${cls} bg-gray-50`} /></Field>
              </div>
              <Field label="Filing Section" required>
                <select value={formData.filing_section} onChange={e => update('filing_section', e.target.value)} className={cls}>
                  {FILING_SECTIONS.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </Field>
            </StepSection>
          )}

          {/* STEP 2: ITR Form Selection */}
          {step === 2 && (
            <StepSection title="Step 2: Select ITR Form" subtitle="Choose the applicable Income Tax Return form">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {[
                  { form: 'ITR-1', name: 'Sahaj', eligibility: 'Salaried individuals, one house property, other sources. Total income ≤ ₹50 lakh.' },
                  { form: 'ITR-2', name: '', eligibility: 'Individuals/HUF with capital gains, foreign income, multiple house properties.' },
                  { form: 'ITR-3', name: '', eligibility: 'Individuals/HUF with income from business or profession (non-presumptive).' },
                  { form: 'ITR-4', name: 'Sugam', eligibility: 'Presumptive income under Sec 44AD/44ADA/44AE. Total income ≤ ₹50 lakh.' },
                ].map(({ form, name, eligibility }) => (
                  <button
                    key={form}
                    type="button"
                    onClick={() => update('itr_type', form)}
                    className={`p-4 rounded-lg border-2 text-left transition-all ${
                      formData.itr_type === form
                        ? 'border-[#003366] bg-blue-50'
                        : 'border-gray-200 hover:border-blue-300'
                    }`}
                  >
                    <div className="flex items-center gap-2 mb-2">
                      <span className="font-bold text-[#003366]">{form}</span>
                      {name && <span className="text-gray-500 text-sm">({name})</span>}
                      {formData.itr_type === form && (
                        <CheckCircle size={16} className="text-green-500 ml-auto" />
                      )}
                    </div>
                    <p className="text-xs text-gray-600">{eligibility}</p>
                  </button>
                ))}
              </div>
              {scenario.expected_itr_type && scenario.expected_itr_type !== formData.itr_type && (
                <div className="mt-4 bg-yellow-50 border border-yellow-200 p-3 rounded text-sm text-yellow-800">
                  ⚠ Based on your scenario, consider using <strong>{scenario.expected_itr_type}</strong>.
                </div>
              )}
            </StepSection>
          )}

          {/* STEP 3: Income Details */}
          {step === 3 && (
            <StepSection title="Step 3: Income Details" subtitle="Enter all sources of income for AY 2024-25">
              {/* Salary */}
              <div className="mb-6">
                <h4 className="font-semibold text-[#003366] border-b pb-2 mb-3">A. Salary Income</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Field label="Employer Name"><input value={formData.employer_name} onChange={e => update('employer_name', e.target.value)} className={cls} /></Field>
                  <Field label="Employer TAN"><input value={formData.tan} onChange={e => update('tan', e.target.value)} className={cls} placeholder="ABCD12345E" /></Field>
                  <AmtField label="Basic Salary" value={formData.basic} onChange={v => update('basic', v)} />
                  <AmtField label="House Rent Allowance (HRA)" value={formData.hra} onChange={v => update('hra', v)} />
                  <AmtField label="Leave Travel Allowance (LTA)" value={formData.lta} onChange={v => update('lta', v)} />
                  <AmtField label="Special Allowance" value={formData.special_allowance} onChange={v => update('special_allowance', v)} />
                  <AmtField label="Other Allowances" value={formData.other_allowance} onChange={v => update('other_allowance', v)} />
                  <AmtField label="Perquisites" value={formData.perquisites} onChange={v => update('perquisites', v)} />
                  <AmtField label="Exempt Allowances" value={formData.exempt_allowances} onChange={v => update('exempt_allowances', v)} note="HRA, LTA etc." />
                </div>
                <div className="mt-3 bg-blue-50 p-3 rounded text-sm">
                  <div className="flex justify-between"><span>Gross Salary</span><strong>₹{grossSalary.toLocaleString('en-IN')}</strong></div>
                  <div className="flex justify-between text-gray-600"><span>Less: Standard Deduction (Sec 16(ia))</span><span>-₹50,000</span></div>
                  <div className="flex justify-between font-bold text-[#003366] border-t mt-1 pt-1">
                    <span>Income from Salary</span><span>₹{Math.max(0, netSalary).toLocaleString('en-IN')}</span>
                  </div>
                </div>
              </div>

              {/* House Property */}
              <div className="mb-6">
                <h4 className="font-semibold text-[#003366] border-b pb-2 mb-3">B. Income from House Property</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Field label="Property Type">
                    <select value={formData.hp_type} onChange={e => update('hp_type', e.target.value)} className={cls}>
                      <option value="self_occupied">Self-Occupied</option>
                      <option value="let_out">Let-Out</option>
                    </select>
                  </Field>
                  {formData.hp_type === 'let_out' && (
                    <>
                      <AmtField label="Gross Annual Value" value={formData.hp_annual_value} onChange={v => update('hp_annual_value', v)} />
                      <AmtField label="Municipal Taxes Paid" value={formData.hp_municipal_taxes} onChange={v => update('hp_municipal_taxes', v)} />
                    </>
                  )}
                  <AmtField label="Home Loan Interest (Sec 24b)" value={formData.hp_loan_interest} onChange={v => update('hp_loan_interest', v)} note="Max ₹2,00,000 for self-occupied" />
                </div>
              </div>

              {/* Other Sources */}
              <div>
                <h4 className="font-semibold text-[#003366] border-b pb-2 mb-3">D. Income from Other Sources</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <AmtField label="Savings Account Interest (Sec 80TTA)" value={formData.savings_interest} onChange={v => update('savings_interest', v)} />
                  <AmtField label="Fixed Deposit Interest" value={formData.fd_interest} onChange={v => update('fd_interest', v)} />
                  <AmtField label="Dividends" value={formData.dividends} onChange={v => update('dividends', v)} />
                  <AmtField label="Family Pension" value={formData.family_pension} onChange={v => update('family_pension', v)} />
                </div>
              </div>
            </StepSection>
          )}

          {/* STEP 4: Deductions */}
          {step === 4 && (
            <StepSection title="Step 4: Deductions (Chapter VI-A)" subtitle="Enter investments and eligible deductions">
              <div className="space-y-4">
                <DeductionRow
                  label="80C — LIC / PPF / ELSS / EPF / Tuition Fees"
                  value={formData.sec_80c}
                  onChange={v => update('sec_80c', v)}
                  limit={150000}
                />
                <DeductionRow
                  label="80D — Health Insurance (Self & Family)"
                  value={formData.sec_80d_self}
                  onChange={v => update('sec_80d_self', v)}
                  limit={25000}
                />
                <DeductionRow
                  label="80D — Health Insurance (Parents)"
                  value={formData.sec_80d_parents}
                  onChange={v => update('sec_80d_parents', v)}
                  limit={25000}
                />
                <DeductionRow
                  label="80E — Education Loan Interest"
                  value={formData.sec_80e}
                  onChange={v => update('sec_80e', v)}
                  limit={Infinity}
                  noLimit
                />
                <DeductionRow
                  label="80G — Donations"
                  value={formData.sec_80g}
                  onChange={v => update('sec_80g', v)}
                  limit={Infinity}
                  noLimit
                />
                <DeductionRow
                  label="80TTA — Savings Interest Deduction"
                  value={formData.sec_80tta}
                  onChange={v => update('sec_80tta', v)}
                  limit={10000}
                />
                <DeductionRow
                  label="80CCD(1B) — NPS Additional Contribution"
                  value={formData.sec_80ccd}
                  onChange={v => update('sec_80ccd', v)}
                  limit={50000}
                />
                <div className="bg-blue-50 border border-blue-200 rounded p-3 flex justify-between font-bold text-sm">
                  <span>Total Deductions (Chapter VI-A)</span>
                  <span className="text-[#003366]">₹{totalDeductions.toLocaleString('en-IN')}</span>
                </div>
              </div>
            </StepSection>
          )}

          {/* STEP 5: Tax Computation */}
          {step === 5 && (
            <StepSection title="Step 5: Tax Computation" subtitle="Auto-computed based on your income and deductions">
              <TaxSummaryTable grossIncome={grossIncome} totalDeductions={totalDeductions} age={dobAge} />
              <div className="mt-4 bg-gray-50 border rounded p-4 text-sm space-y-2">
                <div className="flex justify-between"><span>Gross Total Income</span><strong>₹{taxResult.gross_total_income.toLocaleString('en-IN')}</strong></div>
                <div className="flex justify-between"><span>Less: Deductions (Chapter VI-A)</span><span>-₹{taxResult.total_deductions.toLocaleString('en-IN')}</span></div>
                <div className="flex justify-between border-t pt-2 font-bold text-[#003366]"><span>Total Taxable Income</span><span>₹{taxResult.taxable_income.toLocaleString('en-IN')}</span></div>
              </div>
            </StepSection>
          )}

          {/* STEP 6: Tax Paid */}
          {step === 6 && (
            <StepSection title="Step 6: Tax Payment Details" subtitle="Enter taxes already paid (TDS, Advance Tax, Self Assessment Tax)">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <AmtField label="TDS from Salary (Form 16)" value={formData.tds_salary} onChange={v => update('tds_salary', v)} />
                <AmtField label="TDS from Other Sources (Form 26AS)" value={formData.tds_other} onChange={v => update('tds_other', v)} />
                <AmtField label="Advance Tax Paid" value={formData.advance_tax} onChange={v => update('advance_tax', v)} />
                <AmtField label="Self Assessment Tax" value={formData.self_assessment_tax} onChange={v => update('self_assessment_tax', v)} />
              </div>
              <div className="mt-4 bg-blue-50 rounded p-3 text-sm space-y-1">
                <div className="flex justify-between"><span>Total Tax Paid</span><strong>₹{totalTDS.toLocaleString('en-IN')}</strong></div>
                <div className="flex justify-between text-[#003366] font-bold border-t pt-1">
                  <span>{taxResult.net_payable > 0 ? 'Tax Payable' : 'Refund Due'}</span>
                  <span className={taxResult.net_payable > 0 ? 'text-red-600' : 'text-green-600'}>
                    ₹{Math.max(taxResult.net_payable, taxResult.refund_due).toLocaleString('en-IN')}
                  </span>
                </div>
              </div>
            </StepSection>
          )}

          {/* STEP 7: Bank Details */}
          {step === 7 && (
            <StepSection title="Step 7: Bank Account Details" subtitle="Pre-validate bank account for refund credit">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Field label="Account Number" required>
                  <input value={formData.account_number} onChange={e => update('account_number', e.target.value)} className={cls} placeholder="Enter account number" />
                </Field>
                <Field label="IFSC Code" required>
                  <input value={formData.ifsc} onChange={e => update('ifsc', e.target.value.toUpperCase())} className={cls} placeholder="SBIN0001234" maxLength={11} />
                </Field>
                <Field label="Bank Name" required>
                  <input value={formData.bank_name} onChange={e => update('bank_name', e.target.value)} className={cls} />
                </Field>
                <Field label="Account Type" required>
                  <select value={formData.account_type} onChange={e => update('account_type', e.target.value)} className={cls}>
                    <option value="savings">Savings Account</option>
                    <option value="current">Current Account</option>
                  </select>
                </Field>
              </div>
              <div className="mt-4 bg-yellow-50 border border-yellow-200 p-3 rounded text-sm text-yellow-800">
                ⚠ This account will be used for refund (if any). Ensure details match your bank records.
              </div>
            </StepSection>
          )}

          {/* STEP 8: Declaration & Submit */}
          {step === 8 && (
            <StepSection title="Step 8: Verification & Declaration" subtitle="Verify your return before final submission">
              {/* Summary */}
              <div className="bg-gray-50 border rounded p-4 mb-4 text-sm space-y-2">
                <h4 className="font-bold text-[#003366] mb-2">Return Summary</h4>
                <div className="grid grid-cols-2 gap-2">
                  <SummaryItem label="Taxpayer Name" value={formData.full_name} />
                  <SummaryItem label="PAN" value={formData.pan} />
                  <SummaryItem label="Assessment Year" value={assignment.assessment_year} />
                  <SummaryItem label="ITR Form" value={formData.itr_type} />
                  <SummaryItem label="Gross Income" value={`₹${taxResult.gross_total_income.toLocaleString('en-IN')}`} />
                  <SummaryItem label="Total Deductions" value={`₹${taxResult.total_deductions.toLocaleString('en-IN')}`} />
                  <SummaryItem label="Tax Payable" value={`₹${Math.max(taxResult.old_regime.total_tax, taxResult.new_regime.total_tax).toLocaleString('en-IN')}`} />
                  <SummaryItem label="TDS / Tax Paid" value={`₹${totalTDS.toLocaleString('en-IN')}`} />
                  <SummaryItem
                    label={taxResult.refund_due > 0 ? "Refund Due" : "Net Tax Payable"}
                    value={`₹${Math.max(taxResult.net_payable, taxResult.refund_due).toLocaleString('en-IN')}`}
                    highlight={taxResult.refund_due > 0 ? 'green' : taxResult.net_payable > 0 ? 'red' : 'gray'}
                  />
                </div>
              </div>

              <Field label="Place of Signing" required>
                <input value={formData.place} onChange={e => update('place', e.target.value)} className={cls} placeholder="City / Town" />
              </Field>

              <Field label="Verification Method" required>
                <select value={formData.verification_method} onChange={e => update('verification_method', e.target.value)} className={cls}>
                  <option value="aadhaar_otp">Aadhaar OTP (e-Verify) — Recommended</option>
                  <option value="evc">EVC via Bank Account</option>
                  <option value="dsc">Digital Signature Certificate (DSC)</option>
                </select>
              </Field>

              <div className="mt-4 bg-blue-50 border border-blue-200 rounded p-3 text-sm text-blue-800">
                <p>I hereby declare that the information furnished above is correct, complete and truly stated to the best of my knowledge and belief.</p>
              </div>

              <button
                onClick={handleFinalSubmit}
                disabled={saving}
                className="mt-6 w-full bg-[#008000] hover:bg-green-700 text-white py-3 rounded-lg font-bold text-lg transition-colors disabled:opacity-50"
              >
                {saving ? 'Submitting...' : '✓ Submit Return (e-File)'}
              </button>
            </StepSection>
          )}

          {/* Navigation */}
          <div className="flex items-center justify-between mt-6 pt-4 border-t">
            <button
              onClick={prevStep}
              disabled={step === 1}
              className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed text-sm"
            >
              <ChevronLeft size={16} /> Previous
            </button>
            <span className="text-xs text-gray-500">Step {step} of 8</span>
            {step < 8 ? (
              <button
                onClick={nextStep}
                className="flex items-center gap-2 px-6 py-2 bg-[#003366] text-white rounded hover:bg-blue-900 text-sm font-medium"
              >
                Save & Continue <ChevronRight size={16} />
              </button>
            ) : null}
          </div>
        </div>
      </main>

      <PortalFooter />
    </div>
  )
}

// ─── Helper components ────────────────────────────────────────────────────────

const cls = "w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-[#003366] text-sm"

function StepSection({ title, subtitle, children }: { title: string; subtitle: string; children: React.ReactNode }) {
  return (
    <div>
      <div className="mb-5">
        <h3 className="text-lg font-bold text-[#003366]">{title}</h3>
        <p className="text-gray-500 text-sm mt-0.5">{subtitle}</p>
      </div>
      {children}
    </div>
  )
}

function Field({ label, children, required, note }: { label: string; children: React.ReactNode; required?: boolean; note?: string }) {
  return (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-1">
        {label} {required && <span className="text-red-500">*</span>}
        {note && <span className="text-gray-400 text-xs ml-1">({note})</span>}
      </label>
      {children}
    </div>
  )
}

function AmtField({ label, value, onChange, note }: { label: string; value: number; onChange: (v: number) => void; note?: string }) {
  return (
    <Field label={label} note={note}>
      <div className="relative">
        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">₹</span>
        <input
          type="number"
          value={value || ''}
          onChange={e => onChange(parseFloat(e.target.value) || 0)}
          className={`${cls} pl-7`}
          placeholder="0"
          min="0"
        />
      </div>
    </Field>
  )
}

function DeductionRow({ label, value, onChange, limit, noLimit }: {
  label: string; value: number; onChange: (v: number) => void; limit: number; noLimit?: boolean
}) {
  const used = Math.min(value, limit)
  const pct = noLimit || limit === Infinity ? 100 : Math.min(100, (used / limit) * 100)
  return (
    <div className="bg-gray-50 rounded-lg p-3 border">
      <div className="flex items-center justify-between mb-2">
        <label className="text-sm font-medium text-gray-700">{label}</label>
        {!noLimit && <span className="text-xs text-gray-500">Max: ₹{limit.toLocaleString('en-IN')}</span>}
      </div>
      <div className="flex items-center gap-3">
        <div className="relative flex-1">
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">₹</span>
          <input
            type="number"
            value={value || ''}
            onChange={e => onChange(parseFloat(e.target.value) || 0)}
            className={`${cls} pl-7`}
            placeholder="0"
            min="0"
            max={noLimit ? undefined : limit}
          />
        </div>
        {!noLimit && (
          <div className="w-24">
            <div className="h-1.5 bg-gray-200 rounded-full overflow-hidden">
              <div className="h-full bg-[#003366] rounded-full transition-all" style={{ width: `${pct}%` }} />
            </div>
            <div className="text-xs text-gray-500 mt-0.5 text-right">{pct.toFixed(0)}%</div>
          </div>
        )}
      </div>
    </div>
  )
}

function SummaryItem({ label, value, highlight }: { label: string; value: string; highlight?: 'green' | 'red' | 'gray' }) {
  const color = highlight === 'green' ? 'text-green-600' : highlight === 'red' ? 'text-red-600' : ''
  return (
    <div>
      <div className="text-xs text-gray-500">{label}</div>
      <div className={`font-medium text-sm ${color}`}>{value}</div>
    </div>
  )
}
