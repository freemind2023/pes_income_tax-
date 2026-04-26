export const dynamic = 'force-dynamic'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { format } from 'date-fns'
import { PortalHeader } from '@/components/portal/Header'
import { PortalFooter } from '@/components/portal/Footer'
import { PANCard } from '@/components/portal/PANCard'

export default async function ProfilePage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/auth/login')

  const { data: profile } = await supabase.from('profiles').select('*').eq('id', user.id).single()
  const { data: batch } = profile?.batch_id
    ? await supabase.from('batches').select('name, mentor_id').eq('id', profile.batch_id).single()
    : { data: null }

  return (
    <div className="min-h-screen bg-[#F5F5F5] flex flex-col">
      <PortalHeader userRole={profile?.role} userName={profile?.full_name} />
      <main className="flex-1 max-w-4xl mx-auto px-4 py-6 w-full">
        <h1 className="text-2xl font-bold text-[#003366] mb-6">My Profile</h1>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* PAN Card */}
          <div className="space-y-4">
            <h2 className="font-bold text-gray-700 text-sm uppercase tracking-wide">Simulated PAN Card</h2>
            <PANCard
              pan={profile?.pan_number || ''}
              name={profile?.full_name || ''}
              dob={profile?.date_of_birth ? format(new Date(profile.date_of_birth), 'dd/MM/yyyy') : ''}
            />
          </div>

          {/* Profile details */}
          <div className="md:col-span-2 bg-white rounded-lg border shadow-sm p-5">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-bold text-[#003366]">Personal Information</h2>
              <span className={`text-xs px-2 py-1 rounded-full capitalize font-medium ${
                profile?.role === 'mentor' ? 'bg-purple-100 text-purple-700' :
                profile?.role === 'admin' ? 'bg-red-100 text-red-700' :
                'bg-blue-100 text-blue-700'
              }`}>{profile?.role}</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
              <InfoItem label="Full Name" value={profile?.full_name} />
              <InfoItem label="Email" value={user.email} />
              <InfoItem label="PAN Number" value={profile?.pan_number} highlight />
              <InfoItem label="Date of Birth" value={profile?.date_of_birth ? format(new Date(profile.date_of_birth), 'dd MMMM yyyy') : ''} />
              <InfoItem label="Mobile" value={profile?.phone} />
              {batch && <InfoItem label="Batch" value={batch.name} />}
              <InfoItem label="Member Since" value={profile?.created_at ? format(new Date(profile.created_at), 'dd MMM yyyy') : ''} />
            </div>
          </div>
        </div>
      </main>
      <PortalFooter />
    </div>
  )
}

function InfoItem({ label, value, highlight }: { label: string; value?: string; highlight?: boolean }) {
  return (
    <div>
      <p className="text-xs text-gray-500 uppercase tracking-wide">{label}</p>
      <p className={`font-medium mt-0.5 ${highlight ? 'text-[#003366] font-bold tracking-widest' : 'text-gray-800'}`}>
        {value || '—'}
      </p>
    </div>
  )
}
