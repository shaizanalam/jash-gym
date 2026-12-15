"use client"

import * as React from "react"
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  BarChart,
  Bar,
  Legend,
  ReferenceLine,
} from "recharts"
import { BarChart3, TrendingUp } from "lucide-react"

export interface DailyChartData {
  name: string
  calories: number
  protein: number
  carbs: number
  fat: number
  fibre?: number
}

// Custom Crisp Light Tooltip
function CustomTooltip({ active, payload, label }: any) {
  if (!active || !payload || !payload.length) return null

  return (
    <div className="rounded-2xl bg-white border border-black/10 p-3 shadow-xl text-xs space-y-1">
      <div className="font-bold text-[#111111] pb-1 border-b border-black/5">
        {label}
      </div>
      {payload.map((item: any, idx: number) => (
        <div key={idx} className="flex items-center justify-between gap-4 text-[11px]">
          <span className="flex items-center gap-1.5 font-medium text-[#52525B]">
            <span className="h-2 w-2 rounded-full" style={{ backgroundColor: item.color || item.fill }} />
            {item.name}:
          </span>
          <span className="font-mono font-bold text-[#111111]">
            {Math.round(item.value)} {item.unit || (item.name.toLowerCase().includes("cal") ? "kcal" : "g")}
          </span>
        </div>
      ))}
    </div>
  )
}

export function CalorieTrendChart({
  data,
  targetCalories,
}: {
  data: DailyChartData[]
  targetCalories?: number
}) {
  const [mounted, setMounted] = React.useState(false)

  React.useEffect(() => {
    setMounted(true)
  }, [])

  if (!mounted) {
    return <div className="h-64 w-full flex items-center justify-center text-xs text-[#71717A]">Loading chart...</div>
  }

  const hasData = data && data.some((d) => d.calories > 0)

  if (!hasData) {
    return (
      <div className="h-64 w-full flex flex-col items-center justify-center text-center p-6 rounded-2xl border border-dashed border-black/10 bg-[#F5F6FA]">
        <TrendingUp className="h-6 w-6 text-[#FF6B2C]/50 mb-2" />
        <p className="text-xs font-bold text-[#111111]">No calorie data logged for this period</p>
        <p className="text-[11px] text-[#71717A] mt-1 max-w-xs">
          Log food entries or scan meals to view your calorie trend over time.
        </p>
      </div>
    )
  }

  return (
    <div className="h-64 w-full touch-pan-y">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 12, right: 12, left: -18, bottom: 0 }}>
          <defs>
            <linearGradient id="nmCalorieAreaGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#1D63ED" stopOpacity={0.28} />
              <stop offset="100%" stopColor="#1D63ED" stopOpacity={0.0} />
            </linearGradient>
          </defs>
          <CartesianGrid horizontal={false} vertical={true} stroke="rgba(17, 17, 17, 0.08)" />
          <XAxis dataKey="name" stroke="#71717A" fontSize={11} tickLine={false} axisLine={false} />
          <YAxis
            stroke="#71717A"
            fontSize={11}
            tickLine={false}
            axisLine={false}
            domain={[
              0,
              (dataMax: number) =>
                Math.ceil(Math.max(dataMax, targetCalories || 0) * 1.12),
            ]}
          />
          <Tooltip content={<CustomTooltip />} />
          {targetCalories && targetCalories > 0 && (
            <ReferenceLine
              y={targetCalories}
              stroke="#A1A1AA"
              strokeDasharray="4 4"
              strokeOpacity={0.75}
              label={{
                value: `Target ${targetCalories.toLocaleString()}`,
                position: "insideTopRight",
                fill: "#71717A",
                fontSize: 10,
              }}
            />
          )}
          <Area
            type="monotone"
            dataKey="calories"
            name="Calories"
            stroke="#1D63ED"
            strokeWidth={3}
            fill="url(#nmCalorieAreaGrad)"
            dot={{ r: 4, fill: "#FFFFFF", stroke: "#1D63ED", strokeWidth: 2.5 }}
            activeDot={{ r: 6, fill: "#FFFFFF", stroke: "#0099FF", strokeWidth: 3 }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  )
}

export function MacroDistributionChart({ data }: { data: DailyChartData[] }) {
  const [mounted, setMounted] = React.useState(false)

  React.useEffect(() => {
    setMounted(true)
  }, [])

  if (!mounted) {
    return <div className="h-64 w-full flex items-center justify-center text-xs text-[#71717A]">Loading chart...</div>
  }

  const hasData = data && data.some((d) => d.protein > 0 || d.carbs > 0 || d.fat > 0)

  if (!hasData) {
    return (
      <div className="h-64 w-full flex flex-col items-center justify-center text-center p-6 rounded-2xl border border-dashed border-black/10 bg-[#F5F6FA]">
        <BarChart3 className="h-6 w-6 text-[#1D63ED]/50 mb-2" />
        <p className="text-xs font-bold text-[#111111]">No macronutrient logs available</p>
        <p className="text-[11px] text-[#71717A] mt-1 max-w-xs">
          Macronutrient distribution will appear once meals are logged.
        </p>
      </div>
    )
  }

  return (
    <div className="h-64 w-full touch-pan-y">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(17, 17, 17, 0.08)" />
          <XAxis dataKey="name" stroke="#71717A" fontSize={11} tickLine={false} axisLine={false} />
          <YAxis stroke="#71717A" fontSize={11} tickLine={false} axisLine={false} />
          <Tooltip content={<CustomTooltip />} />
          <Legend
            verticalAlign="top"
            align="right"
            iconType="circle"
            iconSize={8}
            wrapperStyle={{ fontSize: "11px", paddingBottom: "8px" }}
          />
          <Bar dataKey="protein" name="Protein" fill="#7ED321" radius={[6, 6, 0, 0]} />
          <Bar dataKey="carbs" name="Carbs" fill="#1D63ED" radius={[6, 6, 0, 0]} />
          <Bar dataKey="fat" name="Fat" fill="#FF6B2C" radius={[6, 6, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}

export function DashboardTrendChart({
  data,
  targetCalories,
}: {
  data?: { name: string; calories: number }[]
  targetCalories?: number
}) {
  const [mounted, setMounted] = React.useState(false)

  React.useEffect(() => {
    setMounted(true)
  }, [])

  if (!mounted) {
    return <div className="h-44 w-full flex items-center justify-center text-xs text-[#71717A]">Loading chart...</div>
  }

  const hasData = data && data.some((d) => d.calories > 0)

  if (!hasData) {
    return (
      <div className="h-44 w-full flex flex-col items-center justify-center text-center p-4 rounded-2xl border border-dashed border-black/10 bg-[#F5F6FA]">
        <TrendingUp className="h-5 w-5 text-[#FF6B2C]/50 mb-1.5" />
        <p className="text-xs font-bold text-[#111111]">No intake recorded this week</p>
        <p className="text-[11px] text-[#71717A] mt-0.5">Your 7-day trend line will render as you log meals.</p>
      </div>
    )
  }

  return (
    <div className="h-44 w-full touch-pan-y">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 8, right: 10, left: -22, bottom: 0 }}>
          <CartesianGrid horizontal={false} vertical={true} stroke="rgba(17, 17, 17, 0.08)" />
          <XAxis dataKey="name" stroke="#71717A" fontSize={10} tickLine={false} axisLine={false} />
          <YAxis
            stroke="#71717A"
            fontSize={10}
            tickLine={false}
            axisLine={false}
            domain={[
              0,
              (dataMax: number) =>
                Math.ceil(Math.max(dataMax, targetCalories || 0) * 1.12),
            ]}
          />
          <Tooltip content={<CustomTooltip />} />
          {targetCalories && targetCalories > 0 && (
            <ReferenceLine
              y={targetCalories}
              stroke="#A1A1AA"
              strokeDasharray="4 4"
              strokeOpacity={0.7}
            />
          )}
          <Line
            type="monotone"
            dataKey="calories"
            name="Calories"
            stroke="#FF6B2C"
            strokeWidth={3}
            dot={{ r: 3.5, fill: "#FFFFFF", stroke: "#FF6B2C", strokeWidth: 2 }}
            activeDot={{ r: 5.5, fill: "#FFFFFF", stroke: "#FF512F", strokeWidth: 2.5 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}
