'use client'

import { useState, Suspense } from 'react'
import { useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { UserPlus, AlertCircle, CheckCircle2, Eye, EyeOff, Loader2 } from 'lucide-react'
import { createClient } from '@/utils/supabase/client'

function RegisterForm() {
  const searchParams = useSearchParams()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  const [successMsg, setSuccessMsg] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [googleLoading, setGoogleLoading] = useState(false)

  const supabase = createClient()

  const rawNext = searchParams.get('next') ?? '/'
  const nextTarget = rawNext.startsWith('/') && !rawNext.startsWith('//') ? rawNext : '/'

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault()
    setErrorMsg(null)
    setSuccessMsg(null)

    const trimmedEmail = email.trim()
    if (!trimmedEmail) {
      setErrorMsg('Please enter your email address.')
      return
    }

    if (password.length < 6) {
      setErrorMsg('Password must be at least 6 characters long.')
      return
    }

    if (password !== confirmPassword) {
      setErrorMsg('Passwords do not match. Please verify and try again.')
      return
    }

    setLoading(true)

    try {
      const { data, error } = await supabase.auth.signUp({
        email: trimmedEmail,
        password,
        options: {
          emailRedirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(nextTarget)}`,
        },
      })

      if (error) {
        setErrorMsg(error.message)
        setLoading(false)
        return
      }

      // Supabase user enumeration prevention: returns empty identities if account exists
      if (data?.user && data.user.identities && data.user.identities.length === 0) {
        setErrorMsg('An account with this email already exists. Please log in instead.')
        setLoading(false)
        return
      }

      // If email confirmation is disabled, session exists immediately
      if (data?.session) {
        // Redirect directly to home page (or target page)
        window.location.href = nextTarget
        return
      }

      // If email confirmation is enabled in Supabase, inform the user
      setSuccessMsg(
        'Registration successful! Please check your email inbox for the confirmation link to activate your account.'
      )
      setLoading(false)
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'An unexpected error occurred during registration.'
      setErrorMsg(message)
      setLoading(false)
    }
  }

  const handleGoogleLogin = async () => {
    setErrorMsg(null)
    setSuccessMsg(null)
    setGoogleLoading(true)

    try {
      const callbackUrl = `${window.location.origin}/auth/callback?next=${encodeURIComponent(nextTarget)}`

      const { data, error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: callbackUrl,
        },
      })

      if (error) {
        setErrorMsg(error.message)
        setGoogleLoading(false)
        return
      }

      if (data?.url) {
        window.location.assign(data.url)
      }
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to connect with Google.'
      setErrorMsg(message)
      setGoogleLoading(false)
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
          <div className="mb-6 p-3 rounded-[4px] bg-red-500/10 border border-red-500/20 text-red-400 text-xs flex items-start gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span className="leading-relaxed">{errorMsg}</span>
          </div>
        )}

        {successMsg && (
          <div className="mb-6 p-3 rounded-[4px] bg-green-500/10 border border-green-500/20 text-green-400 text-xs flex items-start gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <span className="leading-relaxed block">{successMsg}</span>
              <Link
                href={`/login${nextTarget !== '/' ? `?next=${encodeURIComponent(nextTarget)}` : ''}`}
                className="text-[#FAA405] hover:underline font-medium inline-block text-xs mt-1"
              >
                Go to Sign In &rarr;
              </Link>
            </div>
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
              disabled={loading || googleLoading}
              className="w-full bg-white/[0.03] border border-white/[0.08] rounded-[4px] px-3.5 py-2.5 text-sm text-[#F1ECE4] placeholder-[#726C64] focus:outline-none focus:border-[#FAA405]/60 transition-colors disabled:opacity-50"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#9C958C] mb-1.5">
              Password
            </label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                placeholder="At least 6 characters"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={6}
                disabled={loading || googleLoading}
                className="w-full bg-white/[0.03] border border-white/[0.08] rounded-[4px] pl-3.5 pr-10 py-2.5 text-sm text-[#F1ECE4] placeholder-[#726C64] focus:outline-none focus:border-[#FAA405]/60 transition-colors disabled:opacity-50"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                tabIndex={-1}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#726C64] hover:text-[#F1ECE4] transition-colors"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#9C958C] mb-1.5">
              Confirm Password
            </label>
            <div className="relative">
              <input
                type={showConfirmPassword ? 'text' : 'password'}
                placeholder="Re-enter your password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                minLength={6}
                disabled={loading || googleLoading}
                className="w-full bg-white/[0.03] border border-white/[0.08] rounded-[4px] pl-3.5 pr-10 py-2.5 text-sm text-[#F1ECE4] placeholder-[#726C64] focus:outline-none focus:border-[#FAA405]/60 transition-colors disabled:opacity-50"
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                tabIndex={-1}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#726C64] hover:text-[#F1ECE4] transition-colors"
                aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
              >
                {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading || googleLoading}
            className="w-full mt-2 py-2.5 px-4 bg-[#FAA405] text-[#2A1B0C] font-semibold text-sm rounded-[4px] hover:bg-[#FAA405]/90 disabled:opacity-50 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:cursor-not-allowed"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Creating Account...</span>
              </>
            ) : (
              <>
                <UserPlus className="w-4 h-4" />
                <span>Sign Up</span>
              </>
            )}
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
          type="button"
          onClick={handleGoogleLogin}
          disabled={loading || googleLoading}
          className="w-full py-2.5 px-4 bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.08] text-[#F1ECE4] text-xs font-semibold rounded-[4px] transition-all flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer disabled:cursor-not-allowed"
        >
          {googleLoading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Connecting to Google...</span>
            </>
          ) : (
            <>
              <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24">
                <path
                  fill="#EA4335"
                  d="M12 5c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 1.63 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                />
                <path
                  fill="#4285F4"
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                />
                <path
                  fill="#34A853"
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                />
              </svg>
              <span>Sign in with Google</span>
            </>
          )}
        </button>

        <p className="mt-6 text-center text-xs text-[#9C958C]">
          Already have an account?{' '}
          <Link
            href={`/login${nextTarget !== '/' ? `?next=${encodeURIComponent(nextTarget)}` : ''}`}
            className="text-[#FAA405] hover:underline font-medium"
          >
            Log in here
          </Link>
        </p>
      </div>
    </div>
  )
}

export default function RegisterPage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-7xl mx-auto px-6 min-h-[70vh] flex items-center justify-center py-12">
          <div className="w-full max-w-md bg-white/[0.035] border border-white/[0.08] rounded-[6px] p-8 shadow-xl flex flex-col items-center justify-center">
            <Loader2 className="w-6 h-6 animate-spin text-[#FAA405] mb-2" />
            <p className="text-xs text-[#9C958C]">Loading register form...</p>
          </div>
        </div>
      }
    >
      <RegisterForm />
    </Suspense>
  )
}
