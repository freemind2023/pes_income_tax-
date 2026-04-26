'use client'

import Link from 'next/link'
import { useState } from 'react'
import { Bell, ChevronDown, Globe, LogOut, Menu, User, X } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'

interface HeaderProps {
  userRole?: string
  userName?: string
}

export function PortalHeader({ userRole, userName }: HeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false)
  const [lang, setLang] = useState<'en' | 'hi'>('en')
  const router = useRouter()
  const supabase = createClient()

  async function handleLogout() {
    await supabase.auth.signOut()
    router.push('/auth/login')
    router.refresh()
  }

  return (
    <header className="w-full">
      {/* Top government bar */}
      <div className="bg-[#003366] text-white text-xs py-1 px-4 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <span>भारत सरकार | Government of India</span>
          <span className="hidden sm:block">|</span>
          <span className="hidden sm:block">Ministry of Finance</span>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => setLang(l => l === 'en' ? 'hi' : 'en')}
            className="flex items-center gap-1 hover:text-orange-300 transition-colors"
          >
            <Globe size={12} />
            {lang === 'en' ? 'हिंदी' : 'English'}
          </button>
        </div>
      </div>

      {/* Main header */}
      <div className="bg-[#003366] px-4 py-3">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3">
            {/* Ashoka Pillar SVG */}
            <div className="w-12 h-12 bg-[#FF6600] rounded-full flex items-center justify-center text-white font-bold text-lg flex-shrink-0">
              🏛
            </div>
            <div>
              <div className="text-white font-bold text-lg leading-tight">Income Tax Department</div>
              <div className="text-orange-300 text-sm">e-Filing Portal</div>
              <div className="text-blue-300 text-xs italic">
                {lang === 'en' ? 'Simulation Platform — EdTech' : 'सिमुलेशन प्लेटफार्म — एडटेक'}
              </div>
            </div>
          </Link>

          {/* Desktop nav */}
          <nav className="hidden lg:flex items-center gap-6 text-white text-sm">
            {!userRole ? (
              <>
                <Link href="/auth/register" className="hover:text-orange-300 transition-colors">Register</Link>
                <Link href="/auth/login" className="bg-[#FF6600] hover:bg-orange-500 px-4 py-2 rounded transition-colors">Login</Link>
                <Link href="/tax-calculator" className="hover:text-orange-300 transition-colors">Tax Calculator</Link>
              </>
            ) : (
              <>
                <Link href={`/dashboard/${userRole}`} className="hover:text-orange-300 transition-colors">Dashboard</Link>
                {userRole === 'student' && (
                  <>
                    <Link href="/assignments" className="hover:text-orange-300 transition-colors">File Returns</Link>
                    <Link href="/history" className="hover:text-orange-300 transition-colors">View Filed Returns</Link>
                  </>
                )}
                {userRole === 'mentor' && (
                  <>
                    <Link href="/batches" className="hover:text-orange-300 transition-colors">Batches</Link>
                    <Link href="/assignments/create" className="hover:text-orange-300 transition-colors">Assignments</Link>
                  </>
                )}
                <Link href="/tax-calculator" className="hover:text-orange-300 transition-colors">Tax Calculator</Link>
                <div className="flex items-center gap-2">
                  <button className="relative hover:text-orange-300">
                    <Bell size={18} />
                    <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-4 h-4 flex items-center justify-center">3</span>
                  </button>
                  <div className="flex items-center gap-1 cursor-pointer group">
                    <User size={18} />
                    <span className="max-w-24 truncate">{userName}</span>
                    <ChevronDown size={14} />
                    <div className="absolute top-full right-0 mt-1 bg-white text-gray-800 shadow-lg rounded hidden group-hover:block z-50 min-w-40">
                      <Link href="/profile" className="block px-4 py-2 hover:bg-gray-100 text-sm">My Profile</Link>
                      <button onClick={handleLogout} className="block w-full text-left px-4 py-2 hover:bg-gray-100 text-sm text-red-600">
                        <LogOut size={14} className="inline mr-1" />Logout
                      </button>
                    </div>
                  </div>
                </div>
              </>
            )}
          </nav>

          {/* Mobile menu toggle */}
          <button className="lg:hidden text-white" onClick={() => setMenuOpen(!menuOpen)}>
            {menuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>

        {/* Mobile menu */}
        {menuOpen && (
          <div className="lg:hidden mt-2 pt-2 border-t border-blue-700 text-white text-sm space-y-2 pb-2">
            {!userRole ? (
              <>
                <Link href="/auth/register" className="block px-4 py-2 hover:bg-blue-700 rounded">Register</Link>
                <Link href="/auth/login" className="block px-4 py-2 hover:bg-blue-700 rounded">Login</Link>
                <Link href="/tax-calculator" className="block px-4 py-2 hover:bg-blue-700 rounded">Tax Calculator</Link>
              </>
            ) : (
              <>
                <Link href={`/dashboard/${userRole}`} className="block px-4 py-2 hover:bg-blue-700 rounded">Dashboard</Link>
                <Link href="/tax-calculator" className="block px-4 py-2 hover:bg-blue-700 rounded">Tax Calculator</Link>
                <Link href="/profile" className="block px-4 py-2 hover:bg-blue-700 rounded">My Profile</Link>
                <button onClick={handleLogout} className="block w-full text-left px-4 py-2 hover:bg-blue-700 rounded text-red-300">
                  Logout
                </button>
              </>
            )}
          </div>
        )}
      </div>

      {/* Navigation bar (logged in) */}
      {userRole && (
        <div className="bg-[#0066CC] text-white text-sm hidden lg:block">
          <div className="max-w-7xl mx-auto px-4">
            <nav className="flex items-center gap-0">
              <NavItem href={`/dashboard/${userRole}`}>Dashboard</NavItem>
              {userRole === 'student' && (
                <>
                  <NavItem href="/assignments">File Returns</NavItem>
                  <NavItem href="/history">View Filed Returns</NavItem>
                  <NavItem href="/profile">My Account</NavItem>
                </>
              )}
              {userRole === 'mentor' && (
                <>
                  <NavItem href="/batches">Batches</NavItem>
                  <NavItem href="/students">Students</NavItem>
                  <NavItem href="/assignments/create">Create Assignment</NavItem>
                </>
              )}
              {userRole === 'admin' && (
                <>
                  <NavItem href="/admin/mentors">Mentors</NavItem>
                  <NavItem href="/admin/users">Users</NavItem>
                </>
              )}
              <NavItem href="/tax-calculator">Tax Calculator</NavItem>
            </nav>
          </div>
        </div>
      )}
    </header>
  )
}

function NavItem({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link href={href} className="px-4 py-2 hover:bg-blue-700 transition-colors inline-block border-r border-blue-500">
      {children}
    </Link>
  )
}
