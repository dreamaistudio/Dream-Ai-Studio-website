'use client'

import { useState } from 'react'
import Link from 'next/link'
import { UserPlus, AlertCircle, CheckCircle2 } from 'lucide-react'
import { createClient } from '@/utils/supabase/client'

export default function RegisterPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  const [successMsg, setSuccessMsg] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const supabase = createClient()

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault()
    setErrorMsg(null)
    setSuccessMsg(null)
    setLoading(true)

    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: `${window.location.origin}/auth/callback`,
      },
    })

    setLoading(false)

    if (error) {
      setErrorMsg(error.message)
    } else {
      setSuccessMsg('Registration successful! Please check your email for the confirmation link.')
    }
  }

  const handleGoogleLogin = async () => {
    setErrorMsg(null)
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${window.location.origin}/auth/callback`,
      },
    })
    if (error) {
      setErrorMsg(error.message)
    }
  }

  return (
    <div className="max-w-7xl mx-auto px-6 min-h-[70vh] flex items-center justify-center py-12">
      <div className="w-full max-w-md bg-white/[0.035] border border-white/[0.08] rounded-[6px] p-8 shadow-xl">
        <div className="text-center mb-6">
          <h1 className="font-heading text-2xl font-bold text-[#F1ECE4] mb-2">
            Create an Account
          </h1>
          <p className="text-xs text-[#9C958C]">
            Join Dream AI Studio to like, comment, and engage with AI media
          </p>
        </div>

        {errorMsg && (
          <div className="mb-6 p-3 rounded-[4px] bg-red-500/10 border border-red-500/20 text-red-400 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {successMsg && (
          <div className="mb-6 p-3 rounded-[4px] bg-green-500/10 border border-green-500/20 text-green-400 text-xs flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{successMsg}</span>
          </div>
        )}

        <form onSubmit={handleRegister} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-[#9C958C] mb-1.5">
              Email Address
            </label>
            <input
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full bg-white/[0.03] border border-white/[0.08] rounded-[4px] px-3.5 py-2.5 text-sm text-[#F1ECE4] placeholder-[#726C64] focus:outline-none focus:border-[#FAA405]/60 transition-colors"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#9C958C] mb-1.5">
              Password
            </label>
            <input
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="w-full bg-white/[0.03] border border-white/[0.08] rounded-[4px] px-3.5 py-2.5 text-sm text-[#F1ECE4] placeholder-[#726C64] focus:outline-none focus:border-[#FAA405]/60 transition-colors"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full mt-2 py-2.5 px-4 bg-[#FAA405] text-[#2A1B0C] font-semibold text-sm rounded-[4px] hover:bg-[#FAA405]/90 disabled:opacity-50 transition-all flex items-center justify-center gap-2"
          >
            <UserPlus className="w-4 h-4" />
            <span>{loading ? 'Creating Account...' : 'Sign Up'}</span>
          </button>
        </form>

        <div className="relative my-6 text-center">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-white/[0.08]" />
          </div>
          <span className="relative px-3 bg-[#141311] text-[11px] text-[#726C64] uppercase tracking-wider">
            Or register with
          </span>
        </div>

        <button
          onClick={handleGoogleLogin}
          className="w-full py-2.5 px-4 bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.08] text-[#F1ECE4] text-xs font-semibold rounded-[4px] transition-all flex items-center justify-center gap-2"
        >
          <svg className="w-4 h-4" viewBox="0 0 24 24">
            <path
              fill="currentColor"
              d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
            />
            <path
              fill="currentColor"
              d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
            />
            <path
              fill="currentColor"
              d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
            />
            <path
              fill="currentColor"
              d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
            />
          </svg>
          <span>Sign in with Google</span>
        </button>

        <p className="mt-6 text-center text-xs text-[#9C958C]">
          Already have an account?{' '}
          <Link href="/login" className="text-[#FAA405] hover:underline font-medium">
            Log in here
          </Link>
        </p>
      </div>
    </div>
  )
}
