"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { Loader2 } from "lucide-react"
import { useAppSession } from "@/components/providers"

export function LocalAuthGuard({ children }: { children: React.ReactNode }) {
  const { status } = useAppSession()
  const router = useRouter()

  React.useEffect(() => {
    if (status === "unauthenticated") {
      router.replace("/login")
    }
  }, [status, router])

  if (status === "loading" || status === "unauthenticated") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F5F6FA] text-[#111111]">
        <Loader2 className="h-6 w-6 animate-spin text-[#FF6B2C]" />
      </div>
    )
  }

  return <>{children}</>
}
