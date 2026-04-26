'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import { CheckCircle, Mail } from 'lucide-react'

export default function VerifyPage() {
  const [email, setEmail] = useState('')
  const [resending, setResending] = useState(false)
  const [resendMsg, setResendMsg] = useState('')
  const supabase = createClient()

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      if (data.user?.email) setEmail(data.user.email)
    })
  }, [])

  async function resendEmail() {
    if (!email) return
    setResending(true)
    const { error } = await supabase.auth.resend({ type: 'signup', email })
    setResendMsg(error ? 'Failed to resend. Try again.' : 'Verification email sent!')
    setResending(false)
  }

  return (
    <div className="min-h-screen bg-[#F5F5F5] flex flex-col">
      <div className="bg-[#003366] px-4 py-3 text-center">
        <h1 className="text-white font-bold text-xl">Income Tax Department</h1>
        <p className="text-orange-300 text-sm">e-Filing Portal — Simulation</p>
      </div>
      <div className="bg-[#FF6600] h-1 w-full" />

      <main className="flex-1 flex items-center justify-center p-4">
        <div className="bg-white rounded-lg shadow-lg w-full max-w-md overflow-hidden text-center">
          <div className="bg-[#003366] px-6 py-4">
            <h2 className="text-white font-bold text-lg">Email Verification</h2>
          </div>
          <div className="p-8 space-y-4">
            <div className="flex justify-center">
              <div className="bg-blue-100 rounded-full p-4">
                <Mail className="text-[#003366]" size={40} />
              </div>
            </div>
            <h3 className="text-xl font-bold text-gray-800">Verify Your Email</h3>
            <p className="text-gray-600 text-sm">
              We&apos;ve sent a verification link to{' '}
              <strong className="text-[#003366]">{email || 'your email address'}</strong>.
              Please click the link to activate your account.
            </p>
            <div className="bg-blue-50 border border-blue-200 rounded p-3 text-sm text-blue-700">
              <CheckCircle className="inline mr-1" size={14} />
              Check your spam/junk folder if you don&apos;t see the email.
            </div>
            {resendMsg && (
              <p className="text-sm text-green-600">{resendMsg}</p>
            )}
            <button
              onClick={resendEmail}
              disabled={resending}
              className="w-full border border-[#003366] text-[#003366] hover:bg-blue-50 py-2 rounded text-sm font-medium transition-colors disabled:opacity-50"
            >
              {resending ? 'Sending...' : 'Resend Verification Email'}
            </button>
            <Link href="/auth/login" className="block text-sm text-[#0066CC] hover:underline">
              ← Back to Login
            </Link>
          </div>
        </div>
      </main>
    </div>
  )
}
