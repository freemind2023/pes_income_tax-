import Link from 'next/link'

export function PortalFooter() {
  const year = new Date().getFullYear()

  return (
    <footer className="bg-[#003366] text-white mt-auto">
      <div className="bg-[#FF6600] h-1 w-full" />
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 text-sm">
          <div>
            <h3 className="font-bold mb-3 text-orange-300">Quick Links</h3>
            <ul className="space-y-1 text-blue-200">
              <li><Link href="/" className="hover:text-white">Home</Link></li>
              <li><Link href="/tax-calculator" className="hover:text-white">Tax Calculator</Link></li>
              <li><Link href="/auth/register" className="hover:text-white">Register</Link></li>
              <li><Link href="/auth/login" className="hover:text-white">Login</Link></li>
            </ul>
          </div>
          <div>
            <h3 className="font-bold mb-3 text-orange-300">ITR Forms</h3>
            <ul className="space-y-1 text-blue-200">
              <li className="hover:text-white cursor-pointer">ITR-1 (Sahaj)</li>
              <li className="hover:text-white cursor-pointer">ITR-2</li>
              <li className="hover:text-white cursor-pointer">ITR-3</li>
              <li className="hover:text-white cursor-pointer">ITR-4 (Sugam)</li>
            </ul>
          </div>
          <div>
            <h3 className="font-bold mb-3 text-orange-300">Resources</h3>
            <ul className="space-y-1 text-blue-200">
              <li className="hover:text-white cursor-pointer">e-Filing Help</li>
              <li className="hover:text-white cursor-pointer">Tax Slabs 2024-25</li>
              <li className="hover:text-white cursor-pointer">Deduction Guide</li>
              <li className="hover:text-white cursor-pointer">TDS Returns</li>
            </ul>
          </div>
          <div>
            <h3 className="font-bold mb-3 text-orange-300">About</h3>
            <p className="text-blue-200 text-xs leading-relaxed">
              This is a simulation platform for educational purposes only.
              Built for training students on Income Tax e-Filing procedures.
              Not affiliated with Income Tax Department, Government of India.
            </p>
          </div>
        </div>
      </div>
      <div className="border-t border-blue-700 py-3 text-center text-xs text-blue-300">
        <p>© {year} Income Tax e-Filing Simulation | EdTech Platform | For Educational Use Only</p>
        <p className="mt-1">Last Updated: {new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'long', year: 'numeric' })}</p>
      </div>
    </footer>
  )
}
