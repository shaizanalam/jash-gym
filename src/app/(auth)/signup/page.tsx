"use client"

import { useState, useEffect, useRef } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Eye, EyeOff } from "lucide-react"
import { animate } from "animejs"
import { NutriMentorLogo } from "@/components/ui/logo"
import { HeroNutritionIllustration } from "@/components/ui/template-illustrations"
import { useAppSession } from "@/components/providers"
import { isLocalAppMode } from "@/lib/app-env"

export default function SignupPage() {
  const [firstName, setFirstName] = useState("")
  const [lastName, setLastName] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)
  const router = useRouter()
  const { registerUser, signInUser, signInWithGoogle } = useAppSession()
  const [googleLoading, setGoogleLoading] = useState(false)

  const cardRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = cardRef.current
    if (!el) return
    if (
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches
    ) {
      return
    }
    const clearStyles = () => {
      el.style.transform = ""
      el.style.opacity = ""
      el.style.willChange = ""
    }
    el.style.willChange = "transform, opacity"
    let anim: ReturnType<typeof animate> | null = null
    try {
      anim = animate(el, {
        opacity: [0, 1],
        translateY: [20, 0],
        ease: "outCubic",
        duration: 420,
        onComplete: clearStyles,
      })
    } catch {
      clearStyles()
    }
    const handleGoogleSignIn = async () => {
    setError("")
    setGoogleLoading(true)
    const result = await signInWithGoogle()
    if (!result.ok) {
      setError(result.error || "Google sign-in failed.")
      setGoogleLoading(false)
    }
  }

  return () => {
      try {
        anim?.cancel?.()
      } catch {
        // Ignore cleanup cancellation errors
      }
      clearStyles()
    }
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    const fullName = `${firstName.trim()} ${lastName.trim()}`.trim()
    if (!fullName || !email || !password) {
      setError("Please fill in all fields")
      return
    }
    setLoading(true)
    try {
      const regRes = await registerUser(fullName, email, password)
      if (!regRes.ok) {
        setError(regRes.error || "Signup failed")
        setLoading(false)
        return
      }

      // Automatically sign in upon registration
      const normalizedEmail = email.toLowerCase().trim()
      const rawPassword = password.trim()
      const result = await signInUser(normalizedEmail, rawPassword)

      if (isLocalAppMode()) {
        if (!result.ok) {
          router.replace("/login?registered=true")
        } else {
          router.replace("/")
        }
      } else {
        if (!result.ok) {
          window.location.href = "/login?registered=true"
        } else {
          window.location.href = "/"
        }
      }
    } catch (err) {
      setError("Signup failed. Please try again.")
      setLoading(false)
    }
  }

  const handleGoogleSignIn = async () => {
    setError("")
    setGoogleLoading(true)
    const result = await signInWithGoogle()
    if (!result.ok) {
      setError(result.error || "Google sign-in failed.")
      setGoogleLoading(false)
    }
  }

  return (
    <div className="min-h-dvh flex items-center justify-center bg-[#F5F6FA] px-4 py-8 sm:p-6">
      <div
        ref={cardRef}
        className="w-full max-w-[390px] overflow-hidden rounded-[36px] bg-white shadow-[0_25px_60px_-15px_rgba(17,17,17,0.14)] border border-black/[0.05] flex flex-col relative"
      >
        {/* Screen 1 Sunset Orange Hero Header */}
        <div className="relative pt-8 pb-7 px-7 bg-grad-orange rounded-b-[44px] overflow-hidden text-center text-white flex flex-col items-center">
          <div className="absolute -left-6 top-8 h-24 w-24 rounded-full bg-white/10 pointer-events-none animate-float-slow" />
          <div className="absolute -right-8 bottom-3 h-28 w-28 rounded-full bg-[#FFE031]/20 pointer-events-none animate-float-slow" />

          <div className="relative z-10 mb-2 bg-white shadow-sm px-3.5 py-1.5 rounded-full">
            <NutriMentorLogo size="sm" href="/" />
          </div>

          <span className="relative z-10 text-xs font-extrabold tracking-[0.22em] uppercase mt-1 text-white/95">
            START YOUR
          </span>
          <h1 className="relative z-10 font-display text-5xl leading-[0.95] tracking-wide uppercase mt-0.5 drop-shadow-xs">
            JOURNEY
          </h1>

          <HeroNutritionIllustration className="w-48 h-24 mt-1 relative z-10 animate-float-slow" />
        </div>

        {/* Main Form Sheet */}
        <div className="px-7 pb-8 pt-6 flex-1 flex flex-col">
          {error && (
            <div className="mb-4 p-3 rounded-2xl bg-rose-500/10 border border-rose-500/25 text-rose-600 text-xs font-semibold text-center">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-3 flex-1">
            <div className="grid grid-cols-2 gap-2.5">
              <input
                type="text"
                placeholder="First Name"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                className="w-full h-12 px-4 rounded-full bg-[#F5F6FA] text-sm text-[#111111] placeholder:text-[#71717A] border border-black/[0.07] focus:outline-none focus:border-[#1D63ED] focus:ring-2 focus:ring-[#1D63ED]/20 transition-all"
                required
              />
              <input
                type="text"
                placeholder="Last Name"
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                className="w-full h-12 px-4 rounded-full bg-[#F5F6FA] text-sm text-[#111111] placeholder:text-[#71717A] border border-black/[0.07] focus:outline-none focus:border-[#1D63ED] focus:ring-2 focus:ring-[#1D63ED]/20 transition-all"
                required
              />
            </div>

            <div>
              <input
                type="email"
                placeholder="Email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full h-12 px-5 rounded-full bg-[#F5F6FA] text-sm text-[#111111] placeholder:text-[#71717A] border border-black/[0.07] focus:outline-none focus:border-[#1D63ED] focus:ring-2 focus:ring-[#1D63ED]/20 transition-all"
                required
              />
            </div>

            <div className="relative flex items-center">
              <input
                type={showPassword ? "text" : "password"}
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full h-12 pl-5 pr-12 rounded-full bg-[#F5F6FA] text-sm text-[#111111] placeholder:text-[#71717A] border border-black/[0.07] focus:outline-none focus:border-[#1D63ED] focus:ring-2 focus:ring-[#1D63ED]/20 transition-all"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-4 p-1 text-[#71717A] hover:text-[#111111] transition-colors"
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>

            <button
              type="submit"
              disabled={loading || googleLoading}
              className="w-full h-12 mt-3 rounded-full bg-grad-blue text-white text-sm font-extrabold uppercase tracking-wider shadow-[0_10px_24px_-4px_rgba(29,99,237,0.5)] hover:brightness-105 active:scale-[0.98] transition-all duration-150 flex items-center justify-center cursor-pointer disabled:opacity-50"
            >
              {loading ? "Creating account..." : "Try it now"}
            </button>
          </form>

          {!isLocalAppMode() && (
            <>
              <div className="my-4 flex items-center gap-3">
                <div className="h-[1px] flex-1 bg-black/[0.08]" />
                <span className="text-[11px] font-semibold uppercase tracking-wider text-[#71717A]">
                  or
                </span>
                <div className="h-[1px] flex-1 bg-black/[0.08]" />
              </div>

              <button
                type="button"
                onClick={handleGoogleSignIn}
                disabled={loading || googleLoading}
                className="w-full h-12 rounded-full bg-white hover:bg-[#F5F6FA] text-[#111111] text-sm font-bold border border-black/15 shadow-xs active:scale-[0.98] transition-all duration-150 flex items-center justify-center gap-2.5 cursor-pointer disabled:opacity-50"
              >
                <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    fill="#4285F4"
                    d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 24c3.3 0 6.08-1.09 8.11-2.96l-3.88-3.05c-1.09.73-2.49 1.16-4.23 1.16-3.26 0-6.02-2.2-7-5.16H1.01v3.14C3.05 21.2 7.21 24 12 24Z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5 13.99c-.25-.73-.39-1.51-.39-2.32 0-.81.14-1.59.39-2.32V6.21H1.01C.37 7.49 0 8.95 0 11.67c0 2.72.37 4.18 1.01 5.46l3.99-3.14Z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 4.75c1.8 0 3.41.62 4.68 1.84l3.51-3.51C18.07 1.19 15.3 0 12 0 7.21 0 3.05 2.8 1.01 6.21l3.99 3.14c.98-2.96 3.74-4.6 7-4.6Z"
                  />
                </svg>
                <span>{googleLoading ? "Connecting to Google..." : "Continue with Google"}</span>
              </button>
            </>
          )}

          <p className="mt-5 text-[11px] text-center text-[#71717A] leading-relaxed">
            Signing up for an account means you agree to the{" "}
            <span className="text-[#111111] font-semibold underline">Privacy Policy</span> and{" "}
            <span className="text-[#111111] font-semibold underline">Terms of Service</span>.
          </p>

          <div className="mt-4 text-center text-xs text-[#71717A]">
            Already a member?{" "}
            <Link
              href="/login"
              className="text-[#1D63ED] font-bold hover:underline ml-1"
            >
              Log in here
            </Link>
          </div>
          <div className="mx-auto mt-4 h-1 w-12 rounded-full bg-[#FF6B2C]" />
        </div>
      </div>
    </div>
  )
}

