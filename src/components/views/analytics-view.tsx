"use client"

import * as React from "react"
import Link from "next/link"
import { motion } from "motion/react"
import {
  Flame,
  Egg,
  Droplet,
  Clock,
  TrendingUp,
  Info,
  ArrowRight,
  ArrowLeft,
  Settings,
  SlidersHorizontal,
  Wheat,
} from "lucide-react"
import { Card, Badge, Button, AnimatedGroup, SpringNumber, TextEffect } from "@/components/ui/index"
import { CalorieTrendChart, MacroDistributionChart } from "@/components/charts/nutrition-charts"
import { startOfWeekIST } from "@/lib/dates"
import { resolveNutritionTargets, type GuidanceRecord } from "@/lib/nutrition-targets"
import { useAppSession } from "@/components/providers"
import {
  getLocalAnalyticsData,
  getLocalStoreVersion,
  subscribeLocalStore,
} from "@/lib/local-store"
import type { DashboardFoodEntry } from "@/components/views/dashboard-view"

interface DailyAgg {
  name: string
  calories: number
  protein: number
  carbs: number
  fat: number
  logged: boolean
}

export interface AnalyticsInitialData {
  entries: DashboardFoodEntry[]
  guidance: GuidanceRecord | null
}

const serverSnapshot = () => -1

export function AnalyticsView({ initialData }: { initialData?: AnalyticsInitialData }) {
  const { data: session } = useAppSession()
  const userId = session?.user?.id
  const storeVersion = React.useSyncExternalStore(
    subscribeLocalStore,
    getLocalStoreVersion,
    serverSnapshot
  )

  const data = React.useMemo<AnalyticsInitialData | null>(() => {
    if (initialData) return initialData
    if (storeVersion >= 0 && userId) {
      return getLocalAnalyticsData(userId)
    }
    return null
  }, [initialData, storeVersion, userId])

  const entries = data?.entries || []
  const targets = resolveNutritionTargets(data?.guidance || null)

  const weekStart = startOfWeekIST()
  const dayMap: Record<string, DailyAgg> = {}
  for (let i = 0; i < 7; i++) {
    const d = new Date(weekStart)
    d.setDate(d.getDate() + i)
    const key = d.toISOString().split("T")[0]
    dayMap[key] = {
      name: d.toLocaleDateString("en-US", { weekday: "short" }),
      calories: 0,
      protein: 0,
      carbs: 0,
      fat: 0,
      logged: false,
    }
  }

  for (const e of entries) {
    const key = new Date(e.loggedAt).toISOString().split("T")[0]
    if (dayMap[key]) {
      dayMap[key].calories += e.calories || 0
      dayMap[key].protein += e.proteinG || 0
      dayMap[key].carbs += e.carbsG || 0
      dayMap[key].fat += e.fatG || 0
      dayMap[key].logged = true
    }
  }

  const weeklyData = Object.values(dayMap)
  const loggedDaysList = weeklyData.filter((d) => d.logged && d.calories > 0)
  const loggedDaysCount = loggedDaysList.length

  const totalCalories = loggedDaysList.reduce((s, d) => s + d.calories, 0)
  const totalProtein = loggedDaysList.reduce((s, d) => s + d.protein, 0)
  const totalCarbs = loggedDaysList.reduce((s, d) => s + d.carbs, 0)
  const totalFat = loggedDaysList.reduce((s, d) => s + d.fat, 0)

  const avgCalories = loggedDaysCount > 0 ? Math.round(totalCalories / loggedDaysCount) : 0
  const avgProtein = loggedDaysCount > 0 ? Number((totalProtein / loggedDaysCount).toFixed(1)) : 0
  const avgCarbs = loggedDaysCount > 0 ? Number((totalCarbs / loggedDaysCount).toFixed(1)) : 0
  const avgFat = loggedDaysCount > 0 ? Number((totalFat / loggedDaysCount).toFixed(1)) : 0

  const [timeframe, setTimeframe] = React.useState<"daily" | "week" | "month">("week")

  const todayKey = new Date().toISOString().split("T")[0]
  const todayStats = dayMap[todayKey] || { calories: 0, protein: 0, carbs: 0, fat: 0 }

  const activeCalories = timeframe === "daily" ? Math.round(todayStats.calories) : avgCalories
  const ringProgress = Math.min(100, Math.round((activeCalories / (targets.calories || 2000)) * 100))
  const ringRadius = 74
  const ringCircumference = 2 * Math.PI * ringRadius
  const ringDashOffset = ringCircumference - (ringProgress / 100) * ringCircumference
  const indicatorAngle = ((ringProgress / 100) * 360 - 90) * (Math.PI / 180)
  const indicatorX = 90 + ringRadius * Math.cos(indicatorAngle)
  const indicatorY = 90 + ringRadius * Math.sin(indicatorAngle)

  return (
    <AnimatedGroup preset="blur-slide" className="flex-1 p-4 sm:p-6 lg:p-8 space-y-6 max-w-5xl w-full mx-auto">
      {/* Screen 3 Top Bar */}
      <div className="flex items-center justify-between">
        <Link
          href="/"
          aria-label="Back to dashboard"
          className="h-10 w-10 rounded-full bg-white border border-black/5 shadow-xs flex items-center justify-center text-[#111111] hover:bg-[#F0F2F7] transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
        </Link>
        <div className="text-center flex flex-col items-center">
          <div className="inline-flex items-center gap-2">
            <img src="/icons/nav/insights.png" alt="" className="h-6 w-6 object-contain" />
            <h1 className="text-base sm:text-lg font-bold text-[#111111] tracking-tight">
              <TextEffect>Nutritional Insights</TextEffect>
            </h1>
          </div>
          <p className="text-[11px] text-[#71717A] font-medium">
            {loggedDaysCount} of 7 days logged this week
          </p>
        </div>
        <Link
          href="/settings"
          aria-label="Settings"
          className="h-10 w-10 rounded-full bg-white border border-black/5 shadow-xs flex items-center justify-center hover:bg-[#F0F2F7] transition-colors"
        >
          <img src="/icons/nav/settings.png" alt="Settings" className="h-5 w-5 object-contain" />
        </Link>
      </div>

      {/* Screen 3 Hero: Centered Orange Progress Ring + Giant Tabular Metric */}
      <div className="bg-white rounded-[32px] p-6 sm:p-8 shadow-[0_10px_30px_-8px_rgba(17,17,17,0.06)] border border-black/[0.04] flex flex-col items-center text-center">
        <div className="relative h-[180px] w-[180px] flex items-center justify-center">
          <svg className="h-[180px] w-[180px]" viewBox="0 0 180 180">
            <defs>
              <linearGradient id="insightOrangeGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#FF7B2C" />
                <stop offset="100%" stopColor="#FF512F" />
              </linearGradient>
            </defs>
            {/* Dotted outer track */}
            <circle
              cx="90"
              cy="90"
              r={ringRadius}
              fill="none"
              stroke="#E4E4E7"
              strokeWidth="4"
              strokeDasharray="3 6"
            />
            {/* Active Orange Progress Arc */}
            <motion.circle
              cx="90"
              cy="90"
              r={ringRadius}
              fill="none"
              stroke="url(#insightOrangeGrad)"
              strokeWidth="6"
              strokeLinecap="round"
              strokeDasharray={ringCircumference}
              initial={{ strokeDashoffset: ringCircumference }}
              animate={{ strokeDashoffset: ringDashOffset }}
              transition={{ type: "spring", stiffness: 90, damping: 18 }}
              transform="rotate(-90 90 90)"
            />
            {/* Inner Sunset Orange Disc */}
            <circle cx="90" cy="90" r="56" fill="url(#insightOrangeGrad)" />
            {/* Indicator Dot on Ring */}
            <circle
              cx={indicatorX}
              cy={indicatorY}
              r="7"
              fill="#FF6B2C"
              stroke="#111111"
              strokeWidth="3.5"
            />
          </svg>
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <Flame className="h-11 w-11 text-white drop-shadow-xs animate-float-slow" />
          </div>
        </div>

        <div className="mt-3">
          <div className="flex items-baseline justify-center gap-1.5">
            <SpringNumber
              value={activeCalories}
              className="text-3xl sm:text-4xl font-extrabold text-[#111111] tabular-nums tracking-tight"
            />
            <span className="text-sm font-semibold text-[#71717A]">kcal</span>
          </div>
          <p className="text-xs text-[#71717A] mt-1 max-w-xs mx-auto">
            {timeframe === "daily"
              ? `Today's intake (${ringProgress}% of ${targets.calories.toLocaleString()} kcal goal)`
              : `Weekly daily average vs ${targets.calories.toLocaleString()} kcal target`}
          </p>
        </div>

        {/* Screen 3 Pitch-Black 3-Stat Pill Bar */}
        <div className="w-full max-w-lg mt-6 bg-[#0B0B0F] text-white rounded-[24px] px-4 py-4 grid grid-cols-3 gap-2 shadow-[0_14px_30px_-8px_rgba(11,11,15,0.45)]">
          <div className="flex items-center justify-center gap-2.5">
            <span className="h-8 w-8 rounded-full bg-white text-[#111111] flex items-center justify-center shrink-0">
              <Egg className="h-4 w-4" />
            </span>
            <div className="text-left min-w-0">
              <span className="text-sm font-extrabold tabular-nums block leading-tight">
                <SpringNumber value={timeframe === "daily" ? Math.round(todayStats.protein) : avgProtein} />g
              </span>
              <span className="text-[10px] text-white/60 block">Protein</span>
            </div>
          </div>

          <div className="flex items-center justify-center gap-2.5 border-x border-white/15 px-2">
            <span className="h-8 w-8 rounded-full bg-white text-[#111111] flex items-center justify-center shrink-0">
              <Wheat className="h-4 w-4" />
            </span>
            <div className="text-left min-w-0">
              <span className="text-sm font-extrabold tabular-nums block leading-tight">
                <SpringNumber value={timeframe === "daily" ? Math.round(todayStats.carbs) : Math.round(avgCarbs)} />g
              </span>
              <span className="text-[10px] text-white/60 block">Carbs</span>
            </div>
          </div>

          <div className="flex items-center justify-center gap-2.5">
            <span className="h-8 w-8 rounded-full bg-white text-[#111111] flex items-center justify-center shrink-0">
              <Droplet className="h-4 w-4" />
            </span>
            <div className="text-left min-w-0">
              <span className="text-sm font-extrabold tabular-nums block leading-tight">
                <SpringNumber value={timeframe === "daily" ? Math.round(todayStats.fat) : Math.round(avgFat)} />g
              </span>
              <span className="text-[10px] text-white/60 block">Fat</span>
            </div>
          </div>
        </div>

        {/* Screen 3 Segmented Timeframe Pills: Daily | Week (Blue Pill) | Month */}
        <div className="mt-6 inline-flex items-center gap-1 bg-[#F5F6FA] p-1.5 rounded-full">
          {(["daily", "week", "month"] as const).map((tab) => {
            const active = timeframe === tab
            const label = tab === "daily" ? "Daily" : tab === "week" ? "Week" : "Month"
            return (
              <button
                key={tab}
                type="button"
                onClick={() => setTimeframe(tab)}
                className={`relative px-5 py-1.5 rounded-full text-xs font-bold transition-colors cursor-pointer ${
                  active ? "text-white" : "text-[#71717A] hover:text-[#111111]"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="analyticsTimeframePill"
                    transition={{ type: "spring", stiffness: 420, damping: 32 }}
                    className="absolute inset-0 rounded-full bg-grad-blue shadow-[0_6px_16px_-4px_rgba(29,99,237,0.45)]"
                  />
                )}
                <span className="relative z-10">{label}</span>
              </button>
            )
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-5">
        <Card className="p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between pb-3 border-b border-black/[0.06]">
            <div>
              <h3 className="text-sm font-bold text-[#111111]">
                Calorie Trend (7 Days)
              </h3>
              <p className="text-[11px] text-[#71717A]">
                Daily intake vs {targets.calories.toLocaleString()} kcal target
              </p>
            </div>
            {avgCalories > 0 && (
              <Badge variant="amber" className="text-[10px] font-mono">
                {avgCalories} kcal avg
              </Badge>
            )}
          </div>
          <div className="pt-3">
            <CalorieTrendChart data={weeklyData} targetCalories={targets.calories} />
          </div>
        </Card>

        <Card className="p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between pb-3 border-b border-black/[0.06]">
            <div>
              <h3 className="text-sm font-bold text-[#111111]">
                Macro Distribution
              </h3>
              <p className="text-[11px] text-[#71717A]">
                Protein (lime), Carbs (blue), Fat (orange) in grams
              </p>
            </div>
            <Badge variant="secondary" className="text-[10px]">
              Daily Grams
            </Badge>
          </div>
          <div className="pt-3">
            <MacroDistributionChart data={weeklyData} />
          </div>
        </Card>
      </div>

      <Card className="p-5">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-xs font-bold text-[#111111] uppercase tracking-wider flex items-center gap-2">
            <TrendingUp className="h-3.5 w-3.5 text-[#FF6B2C]" />
            Weekly Observations
          </h3>
          <Link
            href="/profile#targets"
            className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#1D63ED] hover:underline"
          >
            <SlidersHorizontal className="h-3 w-3" />
            Adjust Targets
          </Link>
        </div>

        {loggedDaysCount >= 3 ? (
          <div className="space-y-2 text-xs text-[#52525B]">
            <p>
              • You logged meals on <span className="text-[#111111] font-bold">{loggedDaysCount} out of 7 days</span> this week, averaging <span className="text-[#111111] font-bold">{avgCalories.toLocaleString()} kcal</span> against your <span className="text-[#111111] font-bold">{targets.calories.toLocaleString()} kcal</span> daily target.
            </p>
            <p>
              • Protein intake averaged <span className="text-[#4A8B0C] font-bold">{avgProtein}g per day</span> ({Math.round((avgProtein / targets.protein) * 100)}% of your {targets.protein}g target), providing approximately {Math.round(((avgProtein * 4) / (avgCalories || 1)) * 100)}% of your daily energy.
            </p>
            <p>
              • Consistency check: {loggedDaysCount >= 5 ? "Consistent meal logging patterns detected across weekdays." : "Logging meals on consecutive days helps build clearer nutritional trends."}
            </p>
          </div>
        ) : (
          <div className="flex items-center gap-2 text-xs text-[#71717A]">
            <Info className="h-4 w-4 shrink-0 text-[#FF6B2C]" />
            <span>
              Log meals for at least 3 days this week to generate factual intake observations and consistency patterns.
            </span>
          </div>
        )}
      </Card>

      <Card className="p-5">
        <div className="flex items-center justify-between pb-3 border-b border-black/[0.06]">
          <div>
            <h3 className="text-sm font-bold text-[#111111]">
              Recent Food Entries
            </h3>
            <p className="text-[11px] text-[#71717A]">
              Items logged during this 7-day period
            </p>
          </div>
          <Button variant="ghost" size="sm" asChild className="text-xs">
            <Link href="/journal">
              View Journal <ArrowRight className="h-3 w-3 ml-1" />
            </Link>
          </Button>
        </div>

        <div className="pt-2">
          {entries.length === 0 ? (
            <div className="py-8 text-center text-xs text-[#71717A]">
              <Clock className="h-5 w-5 mx-auto mb-1.5 opacity-40" />
              No entries logged in this week yet.
            </div>
          ) : (
            <div className="divide-y divide-black/[0.06]">
              {entries.slice(0, 6).map((e) => (
                <div key={e.id} className="py-3 flex items-center justify-between first:pt-0 last:pb-0">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="h-2.5 w-2.5 rounded-full bg-[#FF6B2C] shrink-0" />
                    <div className="min-w-0">
                      <span className="text-xs font-bold text-[#111111] block truncate">
                        {e.foodName}
                      </span>
                      <span className="text-[10px] text-[#71717A]">
                        {new Date(e.loggedAt).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" })} • {e.mealCategory.replace("_", " ")}
                      </span>
                    </div>
                  </div>
                  <div className="text-right shrink-0 font-mono text-xs font-bold text-[#111111]">
                    {Math.round(e.calories)} kcal
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </Card>
    </AnimatedGroup>
  )
}
