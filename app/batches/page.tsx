'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import Link from 'next/link'
import { PortalHeader } from '@/components/portal/Header'
import { PortalFooter } from '@/components/portal/Footer'
import { Plus, Users } from 'lucide-react'

export default function BatchesPage() {
  const [batches, setBatches] = useState<any[]>([])
  const [profile, setProfile] = useState<any>(null)
  const [showCreate, setShowCreate] = useState(false)
  const [name, setName] = useState('')
  const [desc, setDesc] = useState('')
  const [loading, setLoading] = useState(false)
  const supabase = createClient()

  async function load() {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return
    const { data: prof } = await supabase.from('profiles').select('*').eq('id', user.id).single()
    setProfile(prof)
    const { data: batchData } = await supabase
      .from('batches')
      .select('*, profiles(id, full_name)')
      .eq('mentor_id', user.id)
    setBatches(batchData || [])
  }

  useEffect(() => { load() }, [])

  async function createBatch() {
    if (!name.trim()) return
    setLoading(true)
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return
    await supabase.from('batches').insert({ name, description: desc, mentor_id: user.id })
    setName(''); setDesc(''); setShowCreate(false)
    await load()
    setLoading(false)
  }

  return (
    <div className="min-h-screen bg-[#F5F5F5] flex flex-col">
      <PortalHeader userRole="mentor" userName={profile?.full_name} />
      <main className="flex-1 max-w-4xl mx-auto px-4 py-6 w-full">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold text-[#003366]">Manage Batches</h1>
          <button
            onClick={() => setShowCreate(!showCreate)}
            className="flex items-center gap-2 bg-[#FF6600] text-white px-4 py-2 rounded text-sm hover:bg-orange-600"
          >
            <Plus size={16} /> Create Batch
          </button>
        </div>

        {showCreate && (
          <div className="bg-white rounded-lg border shadow-sm p-4 mb-4">
            <h2 className="font-bold text-[#003366] mb-3">New Batch</h2>
            <div className="space-y-3">
              <input value={name} onChange={e => setName(e.target.value)} className="w-full px-3 py-2 border rounded text-sm" placeholder="Batch name (e.g. Batch A 2024)" />
              <textarea value={desc} onChange={e => setDesc(e.target.value)} rows={2} className="w-full px-3 py-2 border rounded text-sm" placeholder="Description (optional)" />
              <div className="flex gap-2">
                <button onClick={createBatch} disabled={loading} className="bg-[#003366] text-white px-4 py-2 rounded text-sm hover:bg-blue-900">Create</button>
                <button onClick={() => setShowCreate(false)} className="px-4 py-2 border rounded text-sm">Cancel</button>
              </div>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {batches.map(b => (
            <Link key={b.id} href={`/batches/${b.id}`} className="bg-white rounded-lg border shadow-sm p-5 hover:shadow-md transition-shadow block">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="font-bold text-gray-800">{b.name}</h3>
                  {b.description && <p className="text-gray-500 text-sm mt-1">{b.description}</p>}
                </div>
                <div className="flex items-center gap-1 text-gray-500 text-sm">
                  <Users size={16} />
                  <span>{b.profiles?.length || 0}</span>
                </div>
              </div>
              <div className="mt-3 flex items-center gap-2">
                <span className="text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full">
                  Batch Code: {b.id.slice(0, 8).toUpperCase()}
                </span>
              </div>
            </Link>
          ))}
          {batches.length === 0 && (
            <div className="col-span-2 bg-white rounded-lg border p-10 text-center text-gray-400">
              No batches yet. Create your first batch!
            </div>
          )}
        </div>
      </main>
      <PortalFooter />
    </div>
  )
}
