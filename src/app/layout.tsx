import type { Metadata } from 'next'
import Link from 'next/link'
import { Fraunces, Manrope } from 'next/font/google'
import { createClient } from '@/utils/supabase/server'
import './globals.css'

const fraunces = Fraunces({
  subsets: ['latin'],
  variable: '--font-fraunces',
  display: 'swap',
})

const manrope = Manrope({
  subsets: ['latin'],
  variable: '--font-manrope',
  display: 'swap',
})

export const metadata: Metadata = {
  title: 'Dream AI Studio',
  description: 'AI-Powered Creative Studio — Songs, Videos, Apps & Media',
  icons: {
    icon: [{ url: '/icon.png', sizes: '512x512', type: 'image/png' }],
    apple: [{ url: '/icon.png', sizes: '512x512', type: 'image/png' }],
  },
}

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  return (
    <html lang="en" className={`${fraunces.variable} ${manrope.variable}`}>
      <head>
        <link rel="icon" href="/icon.png" type="image/png" />
      </head>
      <body className="bg-[#141311] text-[#F1ECE4] font-body min-h-screen flex flex-col antialiased selection:bg-[#FAA405] selection:text-[#2A1B0C] relative">
        {/* Fixed Full-Viewport Background Glow Layer (z-0, anchored to screen, stays fixed on scroll) */}
        <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden flex items-center justify-center">
          <div className="absolute w-[800px] h-[500px] sm:w-[1100px] sm:h-[650px] bg-[#341F4D] blur-[160px] rounded-full animate-ambient-glow-full" />
        </div>

        <header className="sticky top-0 z-50 bg-[#141311]/90 backdrop-blur-md border-b border-white/[0.08] px-6 py-3.5">
          <div className="max-w-7xl mx-auto flex items-center justify-between">
            {/* Left: Logo */}
            <Link href="/" className="flex items-center gap-2 group shrink-0">
              <img
                src="/logo-nav.png"
                alt="Dream AI Studio Logo"
                className="h-[52px] w-auto object-contain transition-opacity duration-200 group-hover:opacity-90"
              />
            </Link>

            {/* Middle: Navigation Links in exact order */}
            <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-[#9C958C]">
              <Link href="/studio" className="hover:text-[#FAA405] transition-colors duration-200">
                Studio
              </Link>
              <Link href="/creations" className="hover:text-[#FAA405] transition-colors duration-200">
                Creations
              </Link>
              <Link href="/ads" className="hover:text-[#FAA405] transition-colors duration-200">
                Ads
              </Link>
              <Link href="/reels" className="hover:text-[#FAA405] transition-colors duration-200">
                Reels & Photos
              </Link>
              {user && (
                <Link href="/my-requests" className="hover:text-[#FAA405] transition-colors duration-200">
                  My Requests
                </Link>
              )}
            </nav>

            {/* Right: Auth controls */}
            <div className="flex items-center gap-4 text-sm">
              {user ? (
                <div className="flex items-center gap-3">
                  <span className="text-[#9C958C] text-xs md:text-sm truncate max-w-[180px]">
                    {user.email}
                  </span>
                  <form action="/auth/signout" method="post">
                    <button
                      type="submit"
                      className="px-3 py-1.5 text-xs text-[#F1ECE4] bg-white/[0.05] hover:bg-white/[0.1] border border-white/[0.08] rounded-[4px] transition-all duration-200"
                    >
                      Sign out
                    </button>
                  </form>
                </div>
              ) : (
                <div className="flex items-center gap-3">
                  <Link
                    href="/login"
                    className="text-[#9C958C] hover:text-[#F1ECE4] transition-colors duration-200 px-3 py-1.5"
                  >
                    Login
                  </Link>
                  <Link
                    href="/register"
                    className="px-3.5 py-1.5 text-xs font-semibold text-[#2A1B0C] bg-[#FAA405] hover:bg-[#FAA405]/90 rounded-[4px] transition-all duration-200 shadow-sm"
                  >
                    Register
                  </Link>
                </div>
              )}
            </div>
          </div>

          {/* Mobile nav row */}
          <div className="md:hidden flex items-center justify-around mt-3 pt-3 border-t border-white/[0.06] text-xs text-[#9C958C]">
            <Link href="/studio" className="hover:text-[#FAA405]">Studio</Link>
            <Link href="/creations" className="hover:text-[#FAA405]">Creations</Link>
            <Link href="/ads" className="hover:text-[#FAA405]">Ads</Link>
            <Link href="/reels" className="hover:text-[#FAA405]">Reels & Photos</Link>
            {user && (
              <Link href="/my-requests" className="hover:text-[#FAA405]">My Requests</Link>
            )}
          </div>
        </header>

        <main className="flex-1 w-full relative z-10">{children}</main>

        <footer className="border-t border-white/[0.08] bg-[#141311] py-8 px-6 text-center text-xs text-[#726C64] relative z-10">
          <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
            <p>© {new Date().getFullYear()} Dream AI Studio. All rights reserved.</p>
            <p className="italic">Crafting Extraordinary AI Music, Videos, Apps & Content</p>
          </div>
        </footer>
      </body>
    </html>
  )
}
