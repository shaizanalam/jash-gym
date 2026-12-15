"use client"

import * as React from "react"
import Link from "next/link"
import {
  Plus,
  Calendar,
  ArrowRight,
  CheckCircle2,
  Camera,
  Utensils,
  SlidersHorizontal,
  User,
  Settings,
  Flame,
  Sparkles,
  Leaf,
} from "lucide-react"
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
  Button,
  AiButton,
  Badge,
  Progress,
  AnimatedGroup,
  SpringNumber,
  TextEffect,
} from "@/components/ui/index"
import { OnboardingWizard } from "@/components/onboarding-wizard"
import { DashboardTrendChart } from "@/components/charts/nutrition-charts"
import { WaterGlassIllustration } from "@/components/ui/template-illustrations"
import { MEAL_CATEGORIES } from "@/lib/constants"
import { startOfDayIST } from "@/lib/dates"
import { resolveNutritionTargets, type GuidanceRecord } from "@/lib/nutrition-targets"
import { useAppSession } from "@/components/providers"
import {
  getLocalDashboardData,
  getLocalStoreVersion,
  subscribeLocalStore,
} from "@/lib/local-store"

export interface DashboardFoodEntry {
  id: string
  foodName: string
  estimatedPortionG: number
  calories: number
  proteinG: number
  carbsG: number
  fatG: number
  fibreG?: number | null
  mealCategory: string
  loggedAt: string
}

export interface DashboardInitialData {
  userName: string
  entries: DashboardFoodEntry[]
  weekEntries: DashboardFoodEntry[]
  guidance: GuidanceRecord | null
  needsOnboarding?: boolean
}

const serverSnapshot = () => -1
const emptySubscribe = () => () => {}
const clientHydratedSnapshot = () => true
const serverHydratedSnapshot = () => false

export function DashboardView({ initialData }: { initialData?: DashboardInitialData }) {
  const { data: session } = useAppSession()
  const userId = session?.user?.id
  const storeVersion = React.useSyncExternalStore(
    subscribeLocalStore,
    getLocalStoreVersion,
    serverSnapshot
  )

  const data = React.useMemo<DashboardInitialData | null>(() => {
    if (initialData) return initialData
    if (storeVersion >= 0 && userId) {
      return getLocalDashboardData(userId)
    }
    return null
  }, [initialData, storeVersion, userId])

  const entries = data?.entries || []
  const weekEntries = data?.weekEntries || []
  const guidance = data?.guidance || null

  const today = startOfDayIST()
  const sevenDaysAgo = new Date(today)
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 6)

  const daysMap: Record<string, number> = {}
  for (let i = 0; i < 7; i++) {
    const d = new Date(sevenDaysAgo)
    d.setDate(d.getDate() + i)
    const key = d.toISOString().split("T")[0]
    daysMap[key] = 0
  }
  for (const item of weekEntries) {
    const key = new Date(item.loggedAt).toISOString().split("T")[0]
    if (daysMap[key] !== undefined) {
      daysMap[key] += item.calories || 0
    }
  }

  const weeklyTrend = Object.entries(daysMap).map(([key, calories]) => {
    const d = new Date(key)
    return {
      name: d.toLocaleDateString("en-US", { weekday: "short" }),
      calories: Math.round(calories),
    }
  })

  const loggedCaloriesList = Object.values(daysMap).filter((c) => c > 0)
  const averageDailyCalories = loggedCaloriesList.length
    ? Math.round(loggedCaloriesList.reduce((a, b) => a + b, 0) / loggedCaloriesList.length)
    : 0

  const summary = entries.reduce(
    (acc, e) => ({
      calories: acc.calories + (e.calories || 0),
      protein: acc.protein + (e.proteinG || 0),
      carbs: acc.carbs + (e.carbsG || 0),
      fat: acc.fat + (e.fatG || 0),
      fibre: acc.fibre + (e.fibreG || 0),
    }),
    { calories: 0, protein: 0, carbs: 0, fat: 0, fibre: 0 }
  )

  const targets = resolveNutritionTargets(guidance)
  const targetCalories = targets.calories
  const targetProtein = targets.protein
  const targetCarbs = targets.carbs
  const targetFat = targets.fat
  const targetFibre = targets.fibre

  const remainingCalories = Math.max(0, targetCalories - summary.calories)
  const caloriePercent = Math.min(100, Math.round((summary.calories / targetCalories) * 100))

  const byMeal = MEAL_CATEGORIES.map((cat) => {
    const items = entries.filter((e) => e.mealCategory === cat.id)
    const total = items.reduce((s, e) => s + (e.calories || 0), 0)
    return { ...cat, count: items.length, calories: total, items }
  })

  const currentHour = new Date().getHours()
  let greetingTime = "Good day"
  if (currentHour < 12) greetingTime = "Good morning"
  else if (currentHour < 17) greetingTime = "Good afternoon"
  else greetingTime = "Good evening"

  const displayName = data?.userName || session?.user?.name || "there"
  const firstName = displayName ? displayName.split(" ")[0] : "there"
  const formattedToday = new Intl.DateTimeFormat("en-US", {
    weekday: "long",
    month: "short",
    day: "numeric",
  }).format(new Date())

  const isClientHydrated = React.useSyncExternalStore(
    emptySubscribe,
    clientHydratedSnapshot,
    serverHydratedSnapshot
  )
  const [dismissedOverride, setDismissedOverride] = React.useState(false)

  const dismissOnboarding = React.useCallback(() => {
    if (typeof window !== "undefined") {
      const key = `nutrimentor_onboarding_done_${userId || "default"}`
      window.localStorage.setItem(key, "1")
    }
    setDismissedOverride(true)
  }, [userId])

  const onboardingDismissed =
    !isClientHydrated ||
    dismissedOverride ||
    window.localStorage.getItem(`nutrimentor_onboarding_done_${userId || "default"}`) === "1"
  const showOnboarding = Boolean(data?.needsOnboarding && !onboardingDismissed)
  const isBrandNewUser = entries.length === 0 && weekEntries.length === 0
  const primaryMealIds = new Set(["breakfast", "lunch", "dinner"])
  const visibleMeals = byMeal.filter(
    (meal) => primaryMealIds.has(meal.id) || meal.count > 0
  )

  const loggedMealsCount = byMeal.filter((m) => m.count > 0).length

  const weekStripDays = React.useMemo(() => {
    const now = new Date()
    const currentDay = now.getDay()
    const diffToMon = currentDay === 0 ? -6 : 1 - currentDay
    const monday = new Date(now)
    monday.setDate(now.getDate() + diffToMon)
    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date(monday)
      d.setDate(monday.getDate() + i)
      const isToday =
        d.getDate() === now.getDate() &&
        d.getMonth() === now.getMonth() &&
        d.getFullYear() === now.getFullYear()
      return {
        weekday: d.toLocaleDateString("en-US", { weekday: "short" }),
        dateNum: d.getDate(),
        isToday,
      }
    })
  }, [])

  return (
    <AnimatedGroup preset="blur-slide" className="flex-1 p-4 sm:p-6 lg:p-8 space-y-5 max-w-5xl w-full mx-auto">
      {/* Screen 2 Week Day Strip (inspired by 10082482.jpg) */}
      <div className="grid grid-cols-7 gap-1.5 sm:gap-2">
        {weekStripDays.map((day) => (
          <div
            key={day.dateNum}
            className={`flex flex-col items-center justify-center py-2.5 rounded-2xl transition-all ${
              day.isToday
                ? "bg-grad-orange text-white shadow-[0_8px_18px_-4px_rgba(255,81,47,0.45)] scale-[1.03]"
                : "bg-white text-[#71717A] border border-black/[0.04]"
            }`}
          >
            <span className={`text-[10px] font-semibold ${day.isToday ? "text-white/90" : "text-[#71717A]"}`}>
              {day.weekday}
            </span>
            <span className={`text-sm font-extrabold tabular-nums mt-0.5 ${day.isToday ? "text-white" : "text-[#111111]"}`}>
              {day.dateNum}
            </span>
          </div>
        ))}
      </div>
      {/* Screen 2 Top Hero: Vibrant Sunset Orange Gradient Card */}
      <div className="relative overflow-hidden rounded-[30px] bg-grad-orange text-white p-5 sm:p-6 shadow-[0_16px_36px_-10px_rgba(255,81,47,0.45)] tactile-card">
        <div className="flex items-center justify-between">
          <Link
            href="/journal"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-white/90 hover:text-white bg-white/15 backdrop-blur-xs px-3 py-1.5 rounded-full transition-colors"
          >
            <Calendar className="h-3.5 w-3.5" />
            <span>{formattedToday}</span>
          </Link>

          <div className="flex items-center gap-2">
            <Link
              href="/profile#targets"
              aria-label="Edit nutrition targets"
              className="inline-flex items-center justify-center h-9 w-9 rounded-full bg-white/15 hover:bg-white/25 text-white transition-colors"
            >
              <SlidersHorizontal className="h-4 w-4" />
            </Link>
            <Link
              href="/settings"
              aria-label="Settings and privacy"
              className="inline-flex items-center justify-center h-9 w-9 rounded-full bg-white/90 hover:bg-white shadow-xs transition-transform hover:scale-105"
            >
              <img src="/icons/nav/settings.png" alt="Settings" className="h-5 w-5 object-contain" />
            </Link>
          </div>
        </div>

        {/* Centered Avatar & Greeting */}
        <div className="flex flex-col items-center text-center mt-3">
          <Link
            href="/profile"
            className="h-16 w-16 rounded-full bg-white p-1 shadow-lg flex items-center justify-center hover:scale-105 transition-transform"
            aria-label="Profile"
          >
            <div className="h-full w-full rounded-full bg-[#FF6B2C]/15 flex items-center justify-center text-[#FF512F] font-extrabold text-xl">
              {firstName.charAt(0).toUpperCase()}
            </div>
          </Link>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight mt-2.5">
            <TextEffect>{`Hello, ${firstName}`}</TextEffect>
          </h1>
          <p className="text-xs text-white/85 font-medium mt-0.5">
            {greetingTime} · {caloriePercent}% of daily calorie goal
          </p>
        </div>

        {/* 3-Column Inline Calorie Stats */}
        <div className="grid grid-cols-3 gap-2 pt-4 mt-4 border-t border-white/20 text-center">
          <div>
            <span className="text-[11px] text-white/80 block font-medium">Consumed</span>
            <span className="text-base sm:text-lg font-extrabold tabular-nums">
              <SpringNumber value={Math.round(summary.calories)} />
              <span className="text-[11px] font-semibold ml-0.5">kcal</span>
            </span>
          </div>
          <div className="border-x border-white/20">
            <span className="text-[11px] text-white/80 block font-medium">Target</span>
            <span className="text-base sm:text-lg font-extrabold tabular-nums">
              <SpringNumber value={targetCalories} />
              <span className="text-[11px] font-semibold ml-0.5">kcal</span>
            </span>
          </div>
          <div>
            <span className="text-[11px] text-white/80 block font-medium">Remaining</span>
            <span className="text-base sm:text-lg font-extrabold tabular-nums">
              <SpringNumber value={Math.round(remainingCalories)} />
              <span className="text-[11px] font-semibold ml-0.5">kcal</span>
            </span>
          </div>
        </div>
      </div>

      {showOnboarding && (
        <OnboardingWizard
          userId={userId}
          firstName={firstName}
          onCompleted={dismissOnboarding}
          onDismiss={dismissOnboarding}
        />
      )}

      {/* Screen 2 Middle Feature Card: Electric Cobalt Blue Gradient */}
      <div className="relative overflow-hidden rounded-[28px] bg-grad-blue text-white p-5 sm:p-6 shadow-[0_16px_34px_-10px_rgba(29,99,237,0.45)] flex items-center justify-between gap-4 tactile-card">
        <div className="space-y-2.5 z-10">
          <h2 className="text-base sm:text-lg font-bold tracking-tight">
            Today&apos;s Macro Balance
          </h2>
          <div className="space-y-1.5 text-xs font-medium text-white/90">
            <div className="flex items-center gap-2">
              <span className="h-4 w-4 rounded-full bg-white/20 flex items-center justify-center text-[10px] font-bold">P</span>
              <span>
                Protein <strong className="font-bold text-white tabular-nums">{summary.protein.toFixed(0)}g</strong> / {targetProtein}g
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span className="h-4 w-4 rounded-full bg-white/20 flex items-center justify-center text-[10px] font-bold">C</span>
              <span>
                Carbs <strong className="font-bold text-white tabular-nums">{summary.carbs.toFixed(0)}g</strong> / {targetCarbs}g
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span className="h-4 w-4 rounded-full bg-white/20 flex items-center justify-center text-[10px] font-bold">F</span>
              <span>
                Fat <strong className="font-bold text-white tabular-nums">{summary.fat.toFixed(0)}g</strong> / {targetFat}g
              </span>
            </div>
          </div>
        </div>

        <div className="flex flex-col items-end justify-between gap-3 z-10 shrink-0">
          <WaterGlassIllustration
            percent={caloriePercent || 35}
            label={`${caloriePercent}%`}
            className="w-12 h-14 animate-float-slow"
          />
          <Link
            href="/scanner"
            className="inline-flex items-center gap-1.5 rounded-full bg-white text-[#111111] hover:bg-white/90 px-4 py-2 text-xs font-bold shadow-md active:scale-95 transition-all"
          >
            <img src="/icons/nav/scan.png" alt="" className="h-4 w-4 object-contain" />
            <span>Scan Meal</span>
          </Link>
        </div>

        {/* Subtle decorative curve */}
        <div className="absolute -right-8 -top-10 h-40 w-40 rounded-full border border-white/15 pointer-events-none animate-float-slow" />
        <div className="absolute -right-2 -bottom-12 h-32 w-32 rounded-full bg-white/10 pointer-events-none" />
      </div>

      {/* Screen 2 Bottom 2-Column Bento Grid: Lime Green & Golden Yellow */}
      <div className="grid grid-cols-2 gap-3.5">
        <Link
          href="/journal"
          className="group relative overflow-hidden rounded-[26px] bg-grad-lime text-[#111111] p-4 sm:p-5 flex flex-col justify-between min-h-[144px] shadow-[0_12px_26px_-8px_rgba(126,211,33,0.4)] tactile-card"
        >
          <div className="flex items-center justify-between">
            <span className="text-sm sm:text-base font-bold tracking-tight">Meals</span>
            <span className="h-8 w-8 rounded-full bg-white/90 shadow-xs flex items-center justify-center">
              <img src="/icons/nav/journal.png" alt="" className="h-5 w-5 object-contain" />
            </span>
          </div>

          <div className="flex items-end justify-between mt-4">
            <div>
              <span className="text-xl sm:text-2xl font-extrabold tabular-nums">
                {loggedMealsCount}
              </span>
              <span className="text-xs font-semibold text-[#111111]/75 ml-1">
                / {visibleMeals.length} logged
              </span>
            </div>
            <span className="h-9 w-9 rounded-full bg-white text-[#111111] flex items-center justify-center shadow-sm group-hover:scale-105 transition-transform">
              <ArrowRight className="h-4 w-4" />
            </span>
          </div>
        </Link>

        <Link
          href="/planner"
          className="group relative overflow-hidden rounded-[26px] bg-grad-gold text-[#111111] p-4 sm:p-5 flex flex-col justify-between min-h-[144px] shadow-[0_12px_26px_-8px_rgba(247,151,30,0.4)] tactile-card"
        >
          <div className="flex items-center justify-between">
            <span className="text-sm sm:text-base font-bold tracking-tight">Fibre & Plan</span>
            <span className="h-8 w-8 rounded-full bg-white/90 shadow-xs flex items-center justify-center">
              <img src="/icons/nav/planner.png" alt="" className="h-5 w-5 object-contain" />
            </span>
          </div>

          <div className="flex items-end justify-between mt-4">
            <div>
              <span className="text-xl sm:text-2xl font-extrabold tabular-nums">
                {summary.fibre.toFixed(0)}g
              </span>
              <span className="text-xs font-semibold text-[#111111]/75 ml-1">
                / {targetFibre}g
              </span>
            </div>
            <span className="h-9 w-9 rounded-full bg-white text-[#111111] flex items-center justify-center shadow-sm group-hover:scale-105 transition-transform">
              <ArrowRight className="h-4 w-4" />
            </span>
          </div>
        </Link>
      </div>

      {isBrandNewUser ? (
        <Card className="p-6 sm:p-8 text-center">
          <div className="max-w-md mx-auto space-y-4">
            <div className="h-12 w-12 rounded-2xl bg-[#FF6B2C]/10 text-[#FF512F] flex items-center justify-center mx-auto">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-bold text-[#111111]">
                Ready for your first meal
              </h2>
              <p className="text-xs text-[#71717A] mt-1 leading-relaxed">
                Snap a photo of your plate or type what you ate to start tracking your daily calories and macros.
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
              <Button variant="primary" size="default" asChild className="rounded-full">
                <Link href="/scanner">
                  <Camera className="h-4 w-4 mr-1.5" />
                  Scan Meal Photo
                </Link>
              </Button>
              <Button variant="secondary" size="default" asChild className="rounded-full">
                <Link href="/journal?new=1">
                  <Plus className="h-4 w-4 mr-1.5" />
                  Type Meal Manually
                </Link>
              </Button>
            </div>
          </div>
        </Card>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <Card className="lg:col-span-7 flex flex-col">
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-sm">Weekly Intake Trend</CardTitle>
                  <CardDescription>7-day daily calorie logs vs {targetCalories.toLocaleString()} kcal target</CardDescription>
                </div>
                {averageDailyCalories > 0 && (
                  <Badge variant="amber" className="text-[10px] font-mono">
                    Avg: {averageDailyCalories} kcal
                  </Badge>
                )}
              </div>
            </CardHeader>
            <CardContent className="pt-2 flex-1 flex flex-col justify-center">
              <DashboardTrendChart data={weeklyTrend} targetCalories={targetCalories} />
            </CardContent>
          </Card>

          <Card className="lg:col-span-5 flex flex-col">
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-sm">Today&apos;s Meals</CardTitle>
                  <CardDescription>
                    {loggedMealsCount} meal{loggedMealsCount === 1 ? "" : "s"} logged today
                  </CardDescription>
                </div>
                <Link
                  href="/journal"
                  className="text-xs font-semibold text-[#1D63ED] hover:underline flex items-center gap-1"
                >
                  <span>Journal</span>
                  <ArrowRight className="h-3 w-3" />
                </Link>
              </div>
            </CardHeader>

            <CardContent className="pt-1 flex-1 flex flex-col justify-between space-y-2">
              <div className="space-y-2">
                {visibleMeals.map((meal) => {
                  const isLogged = meal.count > 0

                  return (
                    <div
                      key={meal.id}
                      className="flex items-center justify-between p-3 rounded-2xl bg-[#F5F6FA] hover:bg-[#ECEEF4] transition-colors"
                    >
                      <div className="flex items-center gap-2.5">
                        <div
                          className={`h-8 w-8 rounded-xl flex items-center justify-center text-xs font-medium ${
                            isLogged
                              ? "bg-[#7ED321]/20 text-[#4A8B0C]"
                              : "bg-white text-[#71717A] border border-black/5"
                          }`}
                        >
                          {isLogged ? <CheckCircle2 className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
                        </div>
                        <div>
                          <span className="text-xs font-bold text-[#111111] block">
                            {meal.label}
                          </span>
                          <span className="text-[10px] text-[#71717A]">
                            {isLogged ? `${meal.count} ${meal.count === 1 ? "dish" : "dishes"}` : "Not logged yet"}
                          </span>
                        </div>
                      </div>

                      <div className="text-right">
                        {isLogged ? (
                          <span className="text-xs font-bold text-[#111111] tabular-nums">
                            {Math.round(meal.calories)} <span className="text-[10px] font-medium text-[#71717A]">kcal</span>
                          </span>
                        ) : (
                          <Link
                            href={`/journal?new=1&category=${meal.id}`}
                            className="text-[11px] font-bold text-[#1D63ED] hover:bg-[#1D63ED]/10 px-2.5 py-1 rounded-full transition-colors"
                          >
                            + Log
                          </Link>
                        )}
                      </div>
                    </div>
                  )
                })}
              </div>

              <div className="pt-1 flex items-center justify-between text-[11px] text-[#71717A]">
                <span>Having a snack?</span>
                <Link
                  href="/journal?new=1&category=evening_snack"
                  className="font-bold text-[#111111] hover:underline"
                >
                  + Log snack
                </Link>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {entries.length > 0 && (
        <Card>
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-sm">Today&apos;s Logged Items</CardTitle>
                <CardDescription>Recent entries recorded today</CardDescription>
              </div>
              <Badge variant="secondary" className="text-[10px]">
                {entries.length} {entries.length === 1 ? "entry" : "entries"}
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="pt-1">
            <div className="divide-y divide-black/[0.06]">
              {entries.slice(0, 5).map((entry) => (
                <div key={entry.id} className="py-3 flex items-center justify-between first:pt-0 last:pb-0">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="h-8 w-8 rounded-xl bg-[#FF6B2C]/10 text-[#FF512F] flex items-center justify-center shrink-0">
                      <CheckCircle2 className="h-4 w-4" />
                    </div>
                    <div className="min-w-0">
                      <span className="text-xs font-bold text-[#111111] block truncate">
                        {entry.foodName}
                      </span>
                      <span className="text-[10px] text-[#71717A] block truncate">
                        {entry.estimatedPortionG ? `${entry.estimatedPortionG}g • ` : ""}
                        {entry.mealCategory.replace("_", " ")}
                      </span>
                    </div>
                  </div>
                  <div className="text-right shrink-0 ml-3">
                    <div className="text-xs font-bold text-[#111111] tabular-nums">
                      {Math.round(entry.calories || 0)} kcal
                    </div>
                    <div className="text-[10px] text-[#71717A]">
                      P: {entry.proteinG?.toFixed(0) || 0}g • C: {entry.carbsG?.toFixed(0) || 0}g • F: {entry.fatG?.toFixed(0) || 0}g
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </AnimatedGroup>
  )
}
