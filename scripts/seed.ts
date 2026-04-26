/**
 * Seed script for Income Tax Simulation Platform
 * Run: npx tsx scripts/seed.ts
 *
 * Prerequisites: Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in .env.local
 */

import { createClient } from '@supabase/supabase-js'
import * as dotenv from 'dotenv'
dotenv.config({ path: '.env.local' })

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
  { auth: { autoRefreshToken: false, persistSession: false } }
)

function fakePAN() {
  const alpha = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'
  let pan = ''
  for (let i = 0; i < 5; i++) pan += alpha[Math.floor(Math.random() * 26)]
  for (let i = 0; i < 4; i++) pan += Math.floor(Math.random() * 10)
  pan += alpha[Math.floor(Math.random() * 26)]
  return pan
}

async function createUser(email: string, password: string, metadata: object) {
  const { data, error } = await supabase.auth.admin.createUser({
    email, password, email_confirm: true, user_metadata: metadata
  })
  if (error) throw error
  return data.user!
}

async function seed() {
  console.log('🌱 Starting seed...')

  // 1. Admin
  const admin = await createUser('admin@itrsim.edu', 'Admin@1234', { full_name: 'Admin User', role: 'admin' })
  await supabase.from('profiles').upsert({
    id: admin.id, full_name: 'Admin User', pan_number: fakePAN(), role: 'admin', phone: '9000000000'
  })
  console.log('✅ Admin created')

  // 2. Mentors
  const mentor1 = await createUser('mentor1@itrsim.edu', 'Mentor@1234', { full_name: 'Prof. Rajesh Gupta', role: 'mentor' })
  const mentor2 = await createUser('mentor2@itrsim.edu', 'Mentor@1234', { full_name: 'Dr. Priya Sharma', role: 'mentor' })

  await supabase.from('profiles').upsert([
    { id: mentor1.id, full_name: 'Prof. Rajesh Gupta', pan_number: fakePAN(), role: 'mentor', phone: '9111111111' },
    { id: mentor2.id, full_name: 'Dr. Priya Sharma', pan_number: fakePAN(), role: 'mentor', phone: '9222222222' },
  ])
  console.log('✅ Mentors created')

  // 3. Batches
  const { data: batch1 } = await supabase.from('batches').insert({ name: 'Batch A - 2024', mentor_id: mentor1.id, description: 'Beginner batch for salaried ITR filing' }).select().single()
  const { data: batch2 } = await supabase.from('batches').insert({ name: 'Batch B - Advanced', mentor_id: mentor2.id, description: 'Advanced batch with capital gains scenarios' }).select().single()
  console.log('✅ Batches created:', batch1?.id, batch2?.id)

  // 4. Students
  const studentNames = [
    'Arjun Mehta', 'Neha Singh', 'Rahul Kumar', 'Pooja Patel',
    'Amit Verma', 'Sneha Joshi', 'Vikram Nair', 'Divya Reddy',
    'Rohit Sharma', 'Kavita Rao'
  ]

  const studentIds: string[] = []
  for (let i = 0; i < studentNames.length; i++) {
    const email = `student${i + 1}@itrsim.edu`
    const user = await createUser(email, 'Student@1234', { full_name: studentNames[i], role: 'student' })
    await supabase.from('profiles').upsert({
      id: user.id,
      full_name: studentNames[i],
      pan_number: fakePAN(),
      date_of_birth: `199${Math.floor(Math.random() * 5) + 2}-0${Math.floor(Math.random() * 9) + 1}-15`,
      phone: `9${Math.floor(Math.random() * 900000000 + 100000000)}`,
      role: 'student',
      batch_id: i < 5 ? batch1!.id : batch2!.id,
    })
    studentIds.push(user.id)
    console.log(`  Student ${i + 1}: ${studentNames[i]}`)
  }
  console.log('✅ Students created')

  // 5. Assignments
  const assignments = [
    {
      title: 'Basic Salaried ITR-1 Filing',
      description: 'File ITR-1 for a simple salaried employee with standard deductions',
      assessment_year: '2024-25',
      difficulty: 'beginner',
      max_score: 100,
      batch_id: batch1!.id,
      mentor_id: mentor1.id,
      scenario_data: {
        taxpayer_name: 'Ramesh Gupta',
        age: 35,
        residential_status: 'resident',
        salary_income: { employer_name: 'TCS Ltd', tan: 'MUMA12345T', basic: 600000, hra: 180000, lta: 30000, special_allowance: 120000, other_allowance: 0, perquisites: 0, exempt_allowances: 0 },
        deductions: { section_80c: 100000, section_80d_self: 20000, section_80d_parents: 0, section_80e: 0, section_80g: 5000, section_80tta: 8000, section_80ccd: 0 },
        tds_deducted: 45000,
        expected_itr_type: 'ITR-1',
        scoring_rubric: { itr_form_correct: 20, gross_income_correct: 20, deductions_correct: 20, tax_computed_correct: 25, refund_payable_correct: 15 },
        hints: ['Check the eligibility criteria for ITR-1 carefully.', 'Remember the standard deduction of ₹50,000.'],
      },
    },
    {
      title: 'ITR-1 with HRA Exemption',
      description: 'Compute HRA exemption and file ITR-1 for metro city employee',
      assessment_year: '2024-25',
      difficulty: 'intermediate',
      max_score: 100,
      batch_id: batch1!.id,
      mentor_id: mentor1.id,
      scenario_data: {
        taxpayer_name: 'Sunita Patel',
        age: 28,
        residential_status: 'resident',
        salary_income: { employer_name: 'Infosys Ltd', tan: 'BLRA00001A', basic: 800000, hra: 320000, lta: 40000, special_allowance: 200000, other_allowance: 0, perquisites: 0, exempt_allowances: 160000 },
        deductions: { section_80c: 150000, section_80d_self: 25000, section_80d_parents: 0, section_80e: 0, section_80g: 0, section_80tta: 10000, section_80ccd: 50000 },
        tds_deducted: 120000,
        expected_itr_type: 'ITR-1',
        hints: ['HRA exemption is minimum of: Actual HRA, Rent paid - 10% basic, 50% basic (metro).'],
      },
    },
    {
      title: 'New vs Old Regime Comparison',
      description: 'Compute tax under both regimes and choose the better option',
      assessment_year: '2024-25',
      difficulty: 'intermediate',
      max_score: 100,
      batch_id: batch2!.id,
      mentor_id: mentor2.id,
      scenario_data: {
        taxpayer_name: 'Abhishek Kumar',
        age: 42,
        residential_status: 'resident',
        salary_income: { employer_name: 'HDFC Bank', tan: 'MUMH00001A', basic: 1200000, hra: 400000, lta: 60000, special_allowance: 300000, other_allowance: 0, perquisites: 0, exempt_allowances: 200000 },
        deductions: { section_80c: 150000, section_80d_self: 25000, section_80d_parents: 50000, section_80e: 0, section_80g: 10000, section_80tta: 10000, section_80ccd: 50000 },
        tds_deducted: 250000,
        expected_itr_type: 'ITR-1',
      },
    },
    {
      title: 'Capital Gains — Equity & Mutual Funds',
      description: 'File ITR-2 with STCG and LTCG from equity investments',
      assessment_year: '2024-25',
      difficulty: 'advanced',
      max_score: 100,
      batch_id: batch2!.id,
      mentor_id: mentor2.id,
      scenario_data: {
        taxpayer_name: 'Priya Nair',
        age: 38,
        residential_status: 'resident',
        salary_income: { employer_name: 'Wipro Ltd', tan: 'BLRW00001A', basic: 900000, hra: 300000, lta: 45000, special_allowance: 180000, other_allowance: 0, perquisites: 0, exempt_allowances: 0 },
        deductions: { section_80c: 150000, section_80d_self: 25000, section_80d_parents: 25000, section_80e: 0, section_80g: 0, section_80tta: 10000, section_80ccd: 50000 },
        tds_deducted: 180000,
        expected_itr_type: 'ITR-2',
        hints: ['STCG on equity funds is taxed at 15%. LTCG above ₹1 lakh is taxed at 10%.'],
      },
    },
    {
      title: 'Senior Citizen ITR with FD Interest',
      description: 'File ITR-1 for a senior citizen with multiple income sources',
      assessment_year: '2024-25',
      difficulty: 'beginner',
      max_score: 100,
      batch_id: batch1!.id,
      mentor_id: mentor1.id,
      scenario_data: {
        taxpayer_name: 'Mohan Lal Sharma',
        age: 67,
        residential_status: 'resident',
        salary_income: { employer_name: 'Retired - Pension', tan: 'DELG00001A', basic: 300000, hra: 0, lta: 0, special_allowance: 0, other_allowance: 0, perquisites: 0, exempt_allowances: 0 },
        other_income: { savings_interest: 15000, fd_interest: 80000, dividends: 5000, family_pension: 0, gifts: 0 },
        deductions: { section_80c: 50000, section_80d_self: 50000, section_80d_parents: 0, section_80e: 0, section_80g: 0, section_80tta: 0, section_80ccd: 0 },
        tds_deducted: 8000,
        expected_itr_type: 'ITR-1',
        hints: ['Senior citizens have higher basic exemption of ₹3 lakh under old regime.', '80TTB deduction (not 80TTA) for senior citizens — max ₹50,000.'],
      },
    },
  ]

  for (const a of assignments) {
    await supabase.from('assignments').insert(a)
  }
  console.log('✅ Assignments created')

  // 6. Sample submissions
  const { data: savedAssignments } = await supabase.from('assignments').select('id').limit(5)
  if (savedAssignments && studentIds.length > 0) {
    await supabase.from('submissions').insert([
      {
        assignment_id: savedAssignments[0].id,
        student_id: studentIds[0],
        status: 'reviewed',
        score: 85,
        mentor_feedback: 'Good job! Tax computation is correct. Minor error in HRA exemption calculation.',
        submitted_at: new Date(Date.now() - 3 * 24 * 3600 * 1000).toISOString(),
        reviewed_at: new Date(Date.now() - 1 * 24 * 3600 * 1000).toISOString(),
        form_data: { itr_type: 'ITR-1' },
        tax_computed: { gross_total_income: 930000, total_deductions: 133000, taxable_income: 797000, old_regime: { total_tax: 89400 }, new_regime: { total_tax: 82000 }, recommended_regime: 'new', tds_deducted: 45000, net_payable: 37000, refund_due: 0 }
      },
      {
        assignment_id: savedAssignments[0].id,
        student_id: studentIds[1],
        status: 'submitted',
        submitted_at: new Date().toISOString(),
        form_data: { itr_type: 'ITR-1' },
        tax_computed: { gross_total_income: 930000, total_deductions: 133000, taxable_income: 797000, old_regime: { total_tax: 92000 }, new_regime: { total_tax: 82000 }, recommended_regime: 'new', tds_deducted: 45000, net_payable: 37000, refund_due: 0 }
      },
      {
        assignment_id: savedAssignments[1].id,
        student_id: studentIds[0],
        status: 'in_progress',
        form_data: { itr_type: 'ITR-1', full_name: studentNames[0] }
      },
    ])
  }
  console.log('✅ Sample submissions created')

  console.log('\n🎉 Seed complete!')
  console.log('\nLogin credentials:')
  console.log('Admin: admin@itrsim.edu / Admin@1234')
  console.log('Mentor 1: mentor1@itrsim.edu / Mentor@1234')
  console.log('Mentor 2: mentor2@itrsim.edu / Mentor@1234')
  console.log('Students: student1@itrsim.edu to student10@itrsim.edu / Student@1234')
}

seed().catch(console.error)
