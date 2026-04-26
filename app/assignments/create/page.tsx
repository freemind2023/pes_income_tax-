'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { PortalHeader } from '@/components/portal/Header'
import { PortalFooter } from '@/components/portal/Footer'

const schema = z.object({
  title: z.string().min(3, 'Title required'),
  description: z.string().optional(),
  assessment_year: z.string().min(4),
  difficulty: z.enum(['beginner', 'intermediate', 'advanced']),
  max_score: z.number().min(10).max(100),
  due_date: z.string().optional(),
  batch_id: z.string().min(1, 'Select a batch'),
  taxpayer_name: z.string().min(2),
  taxpayer_age: z.number().min(1).max(120),
  basic_salary: z.number().min(0),
  hra: z.number().min(0),
  special_allowance: z.number().min(0),
  tds_deducted: z.number().min(0),
  sec_80c: z.number().min(0),
  sec_80d: z.number().min(0),
  expected_itr_type: z.enum(['ITR-1', 'ITR-2', 'ITR-3', 'ITR-4']),
  hint_1: z.string().optional(),
  hint_2: z.string().optional(),
  // Rubric
  rubric_itr_form: z.number().min(0),
  rubric_gross_income: z.number().min(0),
  rubric_deductions: z.number().min(0),
  rubric_tax: z.number().min(0),
  rubric_refund: z.number().min(0),
})

type FormData = z.infer<typeof schema>

export default function CreateAssignmentPage() {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [batches, setBatches] = useState<any[]>([])
  const [batchesLoaded, setBatchesLoaded] = useState(false)
  const [profile, setProfile] = useState<any>(null)
  const router = useRouter()
  const supabase = createClient()

  const { register, handleSubmit, formState: { errors }, watch } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      assessment_year: '2024-25',
      difficulty: 'beginner',
      max_score: 100,
      expected_itr_type: 'ITR-1',
      rubric_itr_form: 20,
      rubric_gross_income: 20,
      rubric_deductions: 20,
      rubric_tax: 25,
      rubric_refund: 15,
    },
  })

  // Load batches on mount
  useState(() => {
    supabase.auth.getUser().then(async ({ data: { user } }) => {
      if (!user) return
      const { data: prof } = await supabase.from('profiles').select('*').eq('id', user.id).single()
      setProfile(prof)
      const { data: batchData } = await supabase.from('batches').select('*').eq('mentor_id', user.id)
      setBatches(batchData || [])
      setBatchesLoaded(true)
    })
  })

  async function onSubmit(data: FormData) {
    setLoading(true)
    setError('')
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    const scenarioData = {
      taxpayer_name: data.taxpayer_name,
      age: data.taxpayer_age,
      residential_status: 'resident',
      salary_income: {
        basic: data.basic_salary,
        hra: data.hra,
        special_allowance: data.special_allowance,
        employer_name: 'XYZ Pvt Ltd',
        tan: 'MUMA12345B',
        lta: 0,
        other_allowance: 0,
        perquisites: 0,
        exempt_allowances: 0,
      },
      deductions: {
        section_80c: data.sec_80c,
        section_80d_self: data.sec_80d,
        section_80d_parents: 0,
        section_80e: 0,
        section_80g: 0,
        section_80tta: 0,
        section_80ccd: 0,
      },
      tds_deducted: data.tds_deducted,
      expected_itr_type: data.expected_itr_type,
      scoring_rubric: {
        itr_form_correct: data.rubric_itr_form,
        gross_income_correct: data.rubric_gross_income,
        deductions_correct: data.rubric_deductions,
        tax_computed_correct: data.rubric_tax,
        refund_payable_correct: data.rubric_refund,
      },
      hints: [data.hint_1, data.hint_2].filter(Boolean),
    }

    const { error: insertError } = await supabase.from('assignments').insert({
      title: data.title,
      description: data.description,
      assessment_year: data.assessment_year,
      difficulty: data.difficulty,
      max_score: data.max_score,
      due_date: data.due_date || null,
      batch_id: data.batch_id,
      mentor_id: user.id,
      scenario_data: scenarioData,
    })

    if (insertError) { setError(insertError.message); setLoading(false); return }
    router.push('/dashboard/mentor')
  }

  const rubricTotal = (watch('rubric_itr_form') || 0) + (watch('rubric_gross_income') || 0) +
    (watch('rubric_deductions') || 0) + (watch('rubric_tax') || 0) + (watch('rubric_refund') || 0)

  return (
    <div className="min-h-screen bg-[#F5F5F5] flex flex-col">
      <PortalHeader userRole="mentor" userName={profile?.full_name} />
      <main className="flex-1 max-w-3xl mx-auto px-4 py-6 w-full">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-[#003366]">Create Assignment</h1>
          <p className="text-gray-500 text-sm">Build a scenario for students to practice ITR filing</p>
        </div>

        {error && <div className="bg-red-50 border border-red-300 text-red-700 p-3 rounded mb-4 text-sm">{error}</div>}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          {/* Basic details */}
          <Card title="Assignment Details">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="md:col-span-2">
                <Field label="Assignment Title" error={errors.title?.message}>
                  <input {...register('title')} className={cls} placeholder="e.g. Basic Salaried ITR Filing" />
                </Field>
              </div>
              <div className="md:col-span-2">
                <Field label="Description">
                  <textarea {...register('description')} rows={2} className={cls} placeholder="Brief description for students" />
                </Field>
              </div>
              <Field label="Assessment Year" error={errors.assessment_year?.message}>
                <select {...register('assessment_year')} className={cls}>
                  <option value="2024-25">2024-25</option>
                  <option value="2023-24">2023-24</option>
                </select>
              </Field>
              <Field label="Difficulty" error={errors.difficulty?.message}>
                <select {...register('difficulty')} className={cls}>
                  <option value="beginner">Beginner</option>
                  <option value="intermediate">Intermediate</option>
                  <option value="advanced">Advanced</option>
                </select>
              </Field>
              <Field label="Max Score" error={errors.max_score?.message}>
                <input {...register('max_score', { valueAsNumber: true })} type="number" className={cls} min={10} max={100} />
              </Field>
              <Field label="Due Date">
                <input {...register('due_date')} type="datetime-local" className={cls} />
              </Field>
              <div className="md:col-span-2">
                <Field label="Assign to Batch" error={errors.batch_id?.message}>
                  <select {...register('batch_id')} className={cls}>
                    <option value="">Select batch...</option>
                    {batches.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
                  </select>
                </Field>
              </div>
            </div>
          </Card>

          {/* Scenario data */}
          <Card title="Taxpayer Scenario">
            <div className="bg-blue-50 text-blue-700 p-2 rounded text-xs mb-4">
              This data will be shown to students as pre-filled context for the scenario.
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Field label="Taxpayer Name"><input {...register('taxpayer_name')} className={cls} placeholder="e.g. Rahul Sharma" /></Field>
              <Field label="Taxpayer Age"><input {...register('taxpayer_age', { valueAsNumber: true })} type="number" className={cls} placeholder="35" /></Field>
              <AmtField label="Basic Salary" reg={register('basic_salary', { valueAsNumber: true })} />
              <AmtField label="HRA" reg={register('hra', { valueAsNumber: true })} />
              <AmtField label="Special Allowance" reg={register('special_allowance', { valueAsNumber: true })} />
              <AmtField label="TDS Deducted" reg={register('tds_deducted', { valueAsNumber: true })} />
              <AmtField label="Section 80C Investments" reg={register('sec_80c', { valueAsNumber: true })} />
              <AmtField label="Section 80D Premium" reg={register('sec_80d', { valueAsNumber: true })} />
              <Field label="Expected ITR Form">
                <select {...register('expected_itr_type')} className={cls}>
                  <option value="ITR-1">ITR-1 (Sahaj)</option>
                  <option value="ITR-2">ITR-2</option>
                  <option value="ITR-3">ITR-3</option>
                  <option value="ITR-4">ITR-4 (Sugam)</option>
                </select>
              </Field>
            </div>
          </Card>

          {/* Hints */}
          <Card title="Hints (Optional)">
            <div className="space-y-3">
              <Field label="Hint 1"><input {...register('hint_1')} className={cls} placeholder="Hint for Step 1..." /></Field>
              <Field label="Hint 2"><input {...register('hint_2')} className={cls} placeholder="Hint for computation..." /></Field>
            </div>
          </Card>

          {/* Scoring rubric */}
          <Card title="Scoring Rubric">
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              <Field label="Correct ITR Form"><input {...register('rubric_itr_form', { valueAsNumber: true })} type="number" className={cls} /></Field>
              <Field label="Correct Gross Income"><input {...register('rubric_gross_income', { valueAsNumber: true })} type="number" className={cls} /></Field>
              <Field label="Correct Deductions"><input {...register('rubric_deductions', { valueAsNumber: true })} type="number" className={cls} /></Field>
              <Field label="Correct Tax"><input {...register('rubric_tax', { valueAsNumber: true })} type="number" className={cls} /></Field>
              <Field label="Correct Refund/Payable"><input {...register('rubric_refund', { valueAsNumber: true })} type="number" className={cls} /></Field>
            </div>
            <div className={`mt-3 text-sm font-medium ${rubricTotal > 100 ? 'text-red-600' : 'text-gray-700'}`}>
              Total: {rubricTotal} / 100 {rubricTotal > 100 && '⚠ Exceeds 100'}
            </div>
          </Card>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#FF6600] hover:bg-orange-600 text-white py-3 rounded-lg font-bold text-lg transition-colors disabled:opacity-50"
          >
            {loading ? 'Creating...' : 'Create Assignment →'}
          </button>
        </form>
      </main>
      <PortalFooter />
    </div>
  )
}

const cls = "w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-[#003366] text-sm"

function Card({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="bg-white rounded-lg shadow-sm border overflow-hidden">
      <div className="bg-[#003366] text-white px-4 py-2 text-sm font-semibold">{title}</div>
      <div className="p-4">{children}</div>
    </div>
  )
}

function Field({ label, children, error }: { label: string; children: React.ReactNode; error?: string }) {
  return (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
      {children}
      {error && <p className="text-red-500 text-xs mt-1">{error}</p>}
    </div>
  )
}

function AmtField({ label, reg }: { label: string; reg: any }) {
  return (
    <Field label={label}>
      <div className="relative">
        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">₹</span>
        <input {...reg} type="number" className={`${cls} pl-7`} placeholder="0" min="0" />
      </div>
    </Field>
  )
}
