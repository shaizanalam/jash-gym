"use client"

import * as React from "react"
import { usePathname, useRouter } from "next/navigation"
import Link from "next/link"
import { motion } from "motion/react"
import { useAppSession } from "@/components/providers"
import { isLocalAppMode } from "@/lib/app-env"
import {
  LayoutDashboard,
  Camera,
  List,
  UtensilsCrossed,
  BarChart3,
  User,
  Settings,
  LogOut,
  ChevronLeft,
  ChevronRight,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { NutriMentorLogo } from "@/components/ui/logo"

const NAV_ITEMS: {
  href: string
  label: string
  icon: React.ComponentType<{ className?: string }>
  imgSrc?: string
}[] = [
  { href: "/", label: "Home", icon: LayoutDashboard },
  { href: "/journal", label: "Food Journal", icon: List, imgSrc: "/icons/nav/journal.png" },
  { href: "/scanner", label: "Scan Food", icon: Camera, imgSrc: "/icons/nav/scan.png" },
  { href: "/planner", label: "Meal Planner", icon: UtensilsCrossed, imgSrc: "/icons/nav/planner.png" },
  { href: "/analytics", label: "Insights", icon: BarChart3, imgSrc: "/icons/nav/insights.png" },
  { href: "/profile", label: "Goals & Profile", icon: User, imgSrc: "/icons/nav/profile.png" },
  { href: "/settings", label: "Settings", icon: Settings, imgSrc: "/icons/nav/settings.png" },
]

const BOTTOM_NAV_ITEMS: {
  href: string
  label: string
  icon: React.ComponentType<{ className?: string }>
  imgSrc?: string
  isPrimary?: boolean
}[] = [
  { href: "/", label: "Home", icon: LayoutDashboard },
  { href: "/journal", label: "Journal", icon: List, imgSrc: "/icons/nav/journal.png" },
  { href: "/scanner", label: "Scan", icon: Camera, imgSrc: "/icons/nav/scan.png", isPrimary: true },
  { href: "/planner", label: "Planner", icon: UtensilsCrossed, imgSrc: "/icons/nav/planner.png" },
  { href: "/analytics", label: "Insights", icon: BarChart3, imgSrc: "/icons/nav/insights.png" },
]

export function Navigation() {
  const pathname = usePathname()

  return (
    <div className="lg:hidden fixed bottom-0 left-0 right-0 z-40 px-4 pb-[calc(0.75rem+var(--safe-area-inset-bottom,env(safe-area-inset-bottom,0px)))] pointer-events-none flex justify-center">
      <nav className="pointer-events-auto w-full max-w-[360px] bg-[#0B0B0F] text-white rounded-[26px] px-2 py-2 shadow-[0_14px_34px_-6px_rgba(11,11,15,0.45)] flex items-center justify-around">
        {BOTTOM_NAV_ITEMS.map((item) => {
          const Icon = item.icon
          const isActive = pathname === item.href
          const isPrimary = item.isPrimary

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "relative flex flex-col items-center justify-center py-1.5 px-3 rounded-2xl transition-colors duration-150 min-h-[44px] min-w-[52px] touch-manipulation active:scale-90",
                isPrimary && !isActive && "bg-grad-orange text-white animate-ring-pulse",
                isActive && isPrimary && "text-white",
                isActive && !isPrimary && "text-white font-semibold",
                !isActive && !isPrimary && "text-white/55 hover:text-white"
              )}
            >
              {isActive && (
                <motion.span
                  layoutId="mobileNavActivePill"
                  transition={{ type: "spring", stiffness: 420, damping: 32 }}
                  className={cn(
                    "absolute inset-0 rounded-2xl -z-10",
                    isPrimary
                      ? "bg-grad-blue shadow-[0_4px_14px_rgba(29,99,237,0.45)]"
                      : "bg-white/15"
                  )}
                />
              )}
              {item.imgSrc ? (
                <img
                  src={item.imgSrc}
                  alt=""
                  className={cn(
                    "h-5 w-5 object-contain transition-transform duration-150",
                    isActive ? "scale-110" : ""
                  )}
                />
              ) : (
                <Icon
                  className={cn(
                    "h-[18px] w-[18px] transition-transform duration-150",
                    isActive ? "scale-105 text-white" : ""
                  )}
                />
              )}
              <span className="text-[10px] mt-0.5 tracking-tight font-semibold">
                {item.label}
              </span>
            </Link>
          )
        })}
      </nav>
    </div>
  )
}

export function DesktopNav() {
  const pathname = usePathname()
  const router = useRouter()
  const { data: session, signOutUser } = useAppSession()
  const [collapsed, setCollapsed] = React.useState(false)

  const handleLogout = async () => {
    await signOutUser()
    if (isLocalAppMode()) {
      router.replace("/login")
    }
  }

  return (
    <aside
      className={cn(
        "hidden lg:flex flex-col border-r border-black/[0.06] bg-white h-screen sticky top-0 shrink-0 transition-all duration-200",
        collapsed ? "w-18" : "w-60"
      )}
    >
      {/* Brand Header */}
      <div className="flex h-15 items-center justify-between px-4 border-b border-black/[0.06]">
        <NutriMentorLogo
          size="sm"
          iconOnly={collapsed}
          href="/"
          className="min-w-0"
        />
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="p-1.5 rounded-full text-[#71717A] hover:text-[#111111] hover:bg-[#F5F6FA] transition-colors shrink-0 ml-1"
          title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
        </button>
      </div>

      {/* Nav List */}
      <nav className="flex-1 px-3 py-4 space-y-1.5 overflow-y-auto ios-scroll">
        {!collapsed && (
          <div className="px-3 pb-2 text-[10px] font-bold uppercase tracking-wider text-[#71717A]">
            Menu
          </div>
        )}
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon
          const isActive = pathname === item.href
          return (
            <Link
              key={item.href}
              href={item.href}
              title={collapsed ? item.label : undefined}
              className={cn(
                "group flex items-center gap-3 px-3.5 py-2.5 rounded-2xl text-xs font-semibold transition-all duration-150",
                collapsed && "justify-center px-0 h-11 w-11 mx-auto",
                isActive
                  ? "bg-[#0B0B0F] text-white shadow-sm"
                  : "text-[#71717A] hover:text-[#111111] hover:bg-[#F5F6FA]"
              )}
            >
              {item.imgSrc ? (
                <img
                  src={item.imgSrc}
                  alt=""
                  className="h-6 w-6 shrink-0 object-contain transition-transform duration-200 group-hover:scale-110"
                />
              ) : (
                <Icon className={cn("h-5 w-5 shrink-0", isActive ? "text-white" : "text-[#71717A]")} />
              )}
              {!collapsed && <span>{item.label}</span>}
            </Link>
          )
        })}
      </nav>

      {/* Profile Section */}
      <div className="p-3 border-t border-black/[0.06] bg-[#F5F6FA]/70">
        <Link
          href="/profile"
          className={cn(
            "flex items-center gap-2.5 rounded-2xl hover:bg-white transition-colors",
            collapsed ? "justify-center p-1" : "px-2.5 py-1.5"
          )}
        >
          <div className="h-8 w-8 rounded-full bg-grad-orange text-white flex items-center justify-center font-bold text-xs shrink-0 shadow-xs">
            {(session?.user?.name || "U").charAt(0).toUpperCase()}
          </div>
          {!collapsed && (
            <div className="flex flex-col min-w-0 flex-1">
              <span className="text-xs font-bold text-[#111111] truncate">
                {session?.user?.name || "User"}
              </span>
              <span className="text-[10px] text-[#71717A] truncate">
                {session?.user?.email}
              </span>
            </div>
          )}
        </Link>
        {!collapsed ? (
          <button
            onClick={handleLogout}
            className="mt-2.5 flex w-full items-center justify-center gap-2 px-2.5 py-1.5 rounded-xl text-xs font-semibold text-rose-600 hover:bg-rose-500/10 transition-colors"
          >
            <LogOut className="h-3.5 w-3.5" />
            Sign out
          </button>
        ) : (
          <button
            onClick={handleLogout}
            title="Sign out"
            className="mt-2.5 flex items-center justify-center h-8 w-8 mx-auto rounded-xl text-rose-600 hover:bg-rose-500/10 transition-colors"
          >
            <LogOut className="h-3.5 w-3.5" />
          </button>
        )}
      </div>
    </aside>
  )
}
