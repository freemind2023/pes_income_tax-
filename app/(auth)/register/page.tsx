'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { generateFakePAN } from '@/lib/panGenerator'

const studentSchema = z.object({
  full_name: z.string().min(2, 'Name required'),
  email: z.string().email('Invalid email'),
  password: z.string().min(8, 'Min 8 characters'),
  date_of_birth: z.string().min(1, 'DOB required'),
  phone: z.string().regex(/^[6-9]\d{9}$/, 'Invalid mobile number'),
  batch_code: z.string().min(4, 'Enter batch code from your mentor'),
})

const mentorSchema = z.object({
  full_name: z.string().min(2, 'Name required'),
  email: z.string().email('Invalid email'),
  password: z.string().min(8, 'Min 8 characters'),
  organization: z.string().min(2, 'Organization required'),
  phone: z.string().regex(/^[6-9]\d{9}$/, 'Invalid mobile number'),
})

type StudentForm = z.infer<typeof studentSchema>
type MentorForm = z.infer<typeof mentorSchema>

export default function RegisterPage() {
  const [tab, setTab] = useState<'student' | 'mentor'>('student')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const router = useRouter()
  const supabase = createClient()

  const studentForm = useForm<StudentForm>({ resolver: zodResolver(studentSchema) })
  const mentorForm = useForm<MentorForm>({ resolver: zodResolver(mentorSchema) })

  async function onStudentSubmit(data: StudentForm) {
    setLoading(true)
    setError('')
    try {
      // Find batch by code
      const { data: batch } = await supabase
        .from('batches')
        .select('id')
        .eq('id', data.batch_code)
        .single()

      const fakePAN = generateFakePAN()

      const { data: authData, error: signUpError } = await supabase.auth.signUp({
        email: data.email,
        password: data.password,
        options: {
          data: { full_name: data.full_name, role: 'student' },
          emailRedirectTo: `${window.location.origin}/auth/verify`,
        }
      })

      if (signUpError) { setError(signUpError.message); return }
      if (!authData.user) return

      await supabase.from('profiles').insert({
        id: authData.user.id,
        full_name: data.full_name,
        pan_number: fakePAN,
        date_of_birth: data.date_of_birth,
        phone: data.phone,
        role: 'student',
        batch_id: batch?.id || null,
      })

      setSuccess(`Registration successful! Your fake PAN: ${fakePAN}. Please verify your email.`)
      setTimeout(() => router.push('/auth/verify'), 3000)
    } catch {
      setError('Registration failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  async function onMentorSubmit(data: MentorForm) {
    setLoading(true)
    setError('')
    try {
      const fakePAN = generateFakePAN()

      const { data: authData, error: signUpError } = await supabase.auth.signUp({
        email: data.email,
        password: data.password,
        options: {
          data: { full_name: data.full_name, role: 'mentor' },
          emailRedirectTo: `${window.location.origin}/auth/verify`,
        }
      })

      if (signUpError) { setError(signUpError.message); return }
      if (!authData.user) return

      await supabase.from('profiles').insert({
        id: authData.user.id,
        full_name: data.full_name,
        pan_number: fakePAN,
        phone: data.phone,
        role: 'mentor',
      })

      setSuccess('Mentor registration submitted! Awaiting admin approval. Please verify your email.')
      setTimeout(() => router.push('/auth/verify'), 3000)
    } catch {
      setError('Registration failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#F5F5F5] flex flex-col">
      <div className="bg-[#003366] text-white text-xs py-1 px-4 text-center">
        Income Tax e-Filing Portal — Simulation Platform
      </div>
      <div className="bg-[#003366] px-4 py-3 text-center">
        <h1 className="text-white font-bold text-xl">Income Tax Department</h1>
        <p className="text-orange-300 text-sm">e-Filing Portal — Simulation</p>
      </div>
      <div className="bg-[#FF6600] h-1 w-full" />

      <main className="flex-1 flex items-center justify-center p-4 py-8">
        <div className="bg-white rounded-lg shadow-lg w-full max-w-lg overflow-hidden">
          <div className="bg-[#003366] px-6 py-4">
            <h2 className="text-white font-bold text-lg">New User Registration</h2>
            <p className="text-blue-300 text-sm">Create your e-Filing account</p>
          </div>

          {/* Tabs */}
          <div className="flex border-b">
            <button
              onClick={() => setTab('student')}
              className={`flex-1 py-3 text-sm font-medium transition-colors ${
                tab === 'student' ? 'bg-[#003366] text-white' : 'text-gray-600 hover:bg-gray-50'
              }`}
            >
              Student Registration
            </button>
            <button
              onClick={() => setTab('mentor')}
              className={`flex-1 py-3 text-sm font-medium transition-colors ${
                tab === 'mentor' ? 'bg-[#003366] text-white' : 'text-gray-600 hover:bg-gray-50'
              }`}
            >
              Mentor Registration
            </button>
          </div>

          <div className="p-6">
            {error && (
              <div className="bg-red-50 border border-red-300 text-red-700 px-4 py-3 rounded text-sm mb-4">
                {error}
              </div>
            )}
            {success && (
              <div className="bg-green-50 border border-green-300 text-green-700 px-4 py-3 rounded text-sm mb-4">
                {success}
              </div>
            )}

            {tab === 'student' && (
              <form onSubmit={studentForm.handleSubmit(onStudentSubmit)} className="space-y-4">
                <FormField label="Full Name" error={studentForm.formState.errors.full_name?.message}>
                  <input {...studentForm.register('full_name')} className={inputCls} placeholder="As per Aadhaar card" />
                </FormField>
                <FormField label="Email Address" error={studentForm.formState.errors.email?.message}>
                  <input {...studentForm.register('email')} type="email" className={inputCls} placeholder="Enter email" />
                </FormField>
                <FormField label="Password" error={studentForm.formState.errors.password?.message}>
                  <input {...studentForm.register('password')} type="password" className={inputCls} placeholder="Min 8 characters" />
                </FormField>
                <FormField label="Date of Birth" error={studentForm.formState.errors.date_of_birth?.message}>
                  <input {...studentForm.register('date_of_birth')} type="date" className={inputCls} />
                </FormField>
                <FormField label="Mobile Number" error={studentForm.formState.errors.phone?.message}>
                  <input {...studentForm.register('phone')} className={inputCls} placeholder="10-digit mobile number" />
                </FormField>
                <FormField label="Batch Code" error={studentForm.formState.errors.batch_code?.message}>
                  <input {...studentForm.register('batch_code')} className={inputCls} placeholder="Code provided by your mentor" />
                </FormField>
                <p className="text-xs text-gray-500 bg-blue-50 p-2 rounded">
                  A fake PAN number will be auto-generated for simulation. You will receive it upon registration.
                </p>
                <SubmitButton loading={loading} label="Register as Student" />
              </form>
            )}

            {tab === 'mentor' && (
              <form onSubmit={mentorForm.handleSubmit(onMentorSubmit)} className="space-y-4">
                <FormField label="Full Name" error={mentorForm.formState.errors.full_name?.message}>
                  <input {...mentorForm.register('full_name')} className={inputCls} placeholder="Full name" />
                </FormField>
                <FormField label="Email Address" error={mentorForm.formState.errors.email?.message}>
                  <input {...mentorForm.register('email')} type="email" className={inputCls} placeholder="Work email preferred" />
                </FormField>
                <FormField label="Password" error={mentorForm.formState.errors.password?.message}>
                  <input {...mentorForm.register('password')} type="password" className={inputCls} placeholder="Min 8 characters" />
                </FormField>
                <FormField label="Organization" error={mentorForm.formState.errors.organization?.message}>
                  <input {...mentorForm.register('organization')} className={inputCls} placeholder="Institute / Company name" />
                </FormField>
                <FormField label="Mobile Number" error={mentorForm.formState.errors.phone?.message}>
                  <input {...mentorForm.register('phone')} className={inputCls} placeholder="10-digit mobile number" />
                </FormField>
                <p className="text-xs text-amber-700 bg-amber-50 border border-amber-200 p-2 rounded">
                  Mentor accounts require admin approval before access is granted.
                </p>
                <SubmitButton loading={loading} label="Register as Mentor" />
              </form>
            )}

            <div className="mt-4 text-center text-sm text-gray-600">
              Already registered?{' '}
              <Link href="/auth/login" className="text-[#0066CC] hover:underline font-medium">Login Here</Link>
            </div>
          </div>
        </div>
      </main>

      <footer className="text-center text-xs text-gray-500 py-4 border-t">
        © {new Date().getFullYear()} Income Tax e-Filing Simulation | Educational Platform Only
      </footer>
    </div>
  )
}

const inputCls = "w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-[#003366] text-sm"

function FormField({ label, children, error }: { label: string; children: React.ReactNode; error?: string }) {
  return (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-1">
        {label} <span className="text-red-500">*</span>
      </label>
      {children}
      {error && <p className="text-red-500 text-xs mt-1">{error}</p>}
    </div>
  )
}

function SubmitButton({ loading, label }: { loading: boolean; label: string }) {
  return (
    <button
      type="submit"
      disabled={loading}
      className="w-full bg-[#FF6600] hover:bg-orange-600 text-white py-2.5 rounded font-medium transition-colors disabled:opacity-50"
    >
      {loading ? 'Processing...' : label + ' →'}
    </button>
  )
}
