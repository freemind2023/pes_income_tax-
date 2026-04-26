import Link from 'next/link'
import { PortalHeader } from '@/components/portal/Header'
import { PortalFooter } from '@/components/portal/Footer'
import { BookOpen, Calculator, CheckCircle, Shield, Users, FileText } from 'lucide-react'

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-white flex flex-col">
      <PortalHeader />

      {/* Hero Section */}
      <section className="bg-gradient-to-br from-[#003366] via-[#004488] to-[#0066CC] text-white py-16 px-4">
        <div className="max-w-5xl mx-auto text-center">
          <div className="inline-block bg-[#FF6600] text-white text-xs font-semibold px-3 py-1 rounded-full mb-4 uppercase tracking-wide">
            EdTech Simulation Platform
          </div>
          <h1 className="text-4xl md:text-5xl font-bold leading-tight mb-4">
            Income Tax e-Filing<br />
            <span className="text-orange-300">Practice Portal</span>
          </h1>
          <p className="text-blue-200 text-lg max-w-2xl mx-auto mb-8">
            Learn Income Tax e-Filing in a safe, simulated environment.
            Mentors assign practice scenarios. Students file returns. Get scored and improve.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/auth/register" className="bg-[#FF6600] hover:bg-orange-500 text-white px-8 py-3 rounded-lg font-bold text-lg transition-colors">
              Register Free →
            </Link>
            <Link href="/tax-calculator" className="border-2 border-white hover:bg-white hover:text-[#003366] text-white px-8 py-3 rounded-lg font-bold text-lg transition-colors">
              Try Tax Calculator
            </Link>
          </div>
        </div>
      </section>

      {/* Notice board */}
      <div className="bg-[#FFF8E1] border-y border-yellow-300 py-2 px-4">
        <div className="max-w-5xl mx-auto flex items-center gap-3 text-sm">
          <span className="bg-[#FF6600] text-white px-2 py-0.5 rounded text-xs font-bold flex-shrink-0">NOTICE</span>
          <span className="text-yellow-800">
            This is a simulation platform for educational purposes only. Not affiliated with Income Tax Department, Govt. of India.
          </span>
        </div>
      </div>

      {/* Quick links */}
      <section className="bg-[#F5F5F5] border-b py-6 px-4">
        <div className="max-w-5xl mx-auto">
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
            {[
              { icon: <FileText size={24} />, label: 'File ITR', href: '/auth/register' },
              { icon: <Calculator size={24} />, label: 'Tax Calculator', href: '/tax-calculator' },
              { icon: <BookOpen size={24} />, label: 'e-Learning', href: '/auth/register' },
              { icon: <Users size={24} />, label: 'Batches', href: '/auth/register' },
              { icon: <Shield size={24} />, label: 'My Account', href: '/auth/login' },
              { icon: <CheckCircle size={24} />, label: 'View Status', href: '/auth/login' },
            ].map(item => (
              <Link key={item.label} href={item.href} className="bg-white border rounded-lg p-3 flex flex-col items-center gap-2 hover:border-[#003366] hover:shadow-sm transition-all text-center group">
                <div className="text-[#003366] group-hover:text-[#FF6600] transition-colors">{item.icon}</div>
                <span className="text-xs font-medium text-gray-700">{item.label}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-12 px-4">
        <div className="max-w-5xl mx-auto">
          <h2 className="text-2xl font-bold text-[#003366] text-center mb-8">Platform Features</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <FeatureCard title="8-Step ITR Wizard" desc="Complete ITR filing wizard replicating the actual e-filing portal UI with Old & New regime comparison." icon="📝" color="blue" />
            <FeatureCard title="Mentor Assignments" desc="Mentors create custom scenarios with pre-filled data, scoring rubrics, and hints for guided practice." icon="👨‍🏫" color="orange" />
            <FeatureCard title="Auto-Grading" desc="Submissions are auto-scored against expected values. Mentors can review and provide detailed feedback." icon="🎯" color="green" />
            <FeatureCard title="Tax Engine" desc="Accurate Old & New regime computation with slabs, surcharge, rebate 87A, HRA, capital gains and cess." icon="🧮" color="purple" />
            <FeatureCard title="ITR-V Receipt" desc="Generate a simulated ITR-V acknowledgement receipt with a fake 15-digit acknowledgement number." icon="📄" color="red" />
            <FeatureCard title="Real-time Dashboard" desc="Students track assignment scores and progress. Mentors view batch analytics and pending reviews." icon="📊" color="teal" />
          </div>
        </div>
      </section>

      {/* ITR Forms */}
      <section className="bg-[#F5F5F5] py-10 px-4">
        <div className="max-w-5xl mx-auto">
          <h2 className="text-2xl font-bold text-[#003366] text-center mb-6">Supported ITR Forms</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { form: 'ITR-1', name: 'Sahaj', desc: 'For salaried individuals with income ≤ ₹50L' },
              { form: 'ITR-2', name: '', desc: 'For individuals with capital gains or foreign income' },
              { form: 'ITR-3', name: '', desc: 'For business/profession income (non-presumptive)' },
              { form: 'ITR-4', name: 'Sugam', desc: 'Presumptive income under Sec 44AD/44ADA' },
            ].map(f => (
              <div key={f.form} className="bg-white border rounded-lg p-4 hover:border-[#003366] transition-colors">
                <div className="flex items-center gap-2 mb-2">
                  <span className="bg-[#003366] text-white text-sm font-bold px-2 py-0.5 rounded">{f.form}</span>
                  {f.name && <span className="text-gray-500 text-sm">({f.name})</span>}
                </div>
                <p className="text-xs text-gray-600">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="bg-[#003366] text-white py-12 px-4 text-center">
        <div className="max-w-2xl mx-auto">
          <h2 className="text-2xl font-bold mb-3">Ready to Practice Income Tax Filing?</h2>
          <p className="text-blue-200 mb-6">Join students and mentors on India&apos;s most comprehensive ITR filing simulation platform.</p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link href="/auth/register" className="bg-[#FF6600] hover:bg-orange-500 px-8 py-3 rounded-lg font-bold transition-colors">Register as Student</Link>
            <Link href="/auth/register" className="border border-white hover:bg-white hover:text-[#003366] px-8 py-3 rounded-lg font-bold transition-colors">Register as Mentor</Link>
          </div>
        </div>
      </section>

      <PortalFooter />
    </div>
  )
}

function FeatureCard({ title, desc, icon, color }: { title: string; desc: string; icon: string; color: string }) {
  const colorMap: Record<string, string> = {
    blue: 'bg-blue-50 border-blue-200', orange: 'bg-orange-50 border-orange-200',
    green: 'bg-green-50 border-green-200', purple: 'bg-purple-50 border-purple-200',
    red: 'bg-red-50 border-red-200', teal: 'bg-teal-50 border-teal-200',
  }
  return (
    <div className={`${colorMap[color]} border rounded-lg p-5`}>
      <div className="text-3xl mb-3">{icon}</div>
      <h3 className="font-bold text-gray-800 mb-2">{title}</h3>
      <p className="text-gray-600 text-sm">{desc}</p>
    </div>
  )
}
