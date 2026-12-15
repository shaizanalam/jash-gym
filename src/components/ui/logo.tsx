import React from "react"
import Link from "next/link"
import Image from "next/image"
import { cn } from "@/lib/utils"

interface LogoProps {
  className?: string
  iconOnly?: boolean
  size?: "sm" | "md" | "lg" | "xl"
  href?: string
  variant?: "dark" | "light"
}

/**
 * Authentic NutriMentor Icon Emblem (Heart + Leaf + Trend Arrow)
 * Rendered from the exact brand asset with alpha transparency
 */
export function NutriMentorIcon({
  className,
  size = 28,
}: {
  className?: string
  size?: number
}) {
  return (
    <div
      style={{ width: size, height: size }}
      className={cn("relative shrink-0 select-none", className)}
    >
      <Image
        src="/logo-icon.png"
        alt="NutriMentor"
        width={size * 2}
        height={size * 2}
        className="w-full h-full object-contain pointer-events-none"
        priority
      />
    </div>
  )
}

/**
 * Authentic Full NutriMentor Logo
 * Features the exact heart-leaf-arrow emblem and the 3-tone wordmark:
 * Nutri (White) + Ment (Green) + or (Orange)
 */
export function NutriMentorLogo({
  className,
  iconOnly = false,
  size = "md",
  href = "/",
  variant = "dark",
}: LogoProps) {
  const sizeMap = {
    sm: { iconSize: 24, textClass: "text-base", gap: "gap-2" },
    md: { iconSize: 30, textClass: "text-lg", gap: "gap-2.5" },
    lg: { iconSize: 38, textClass: "text-2xl", gap: "gap-3" },
    xl: { iconSize: 48, textClass: "text-3xl", gap: "gap-3.5" },
  }

  const current = sizeMap[size] || sizeMap.md

  const content = iconOnly ? (
    <div className={cn("inline-flex items-center justify-center select-none group", className)}>
      <NutriMentorIcon
        size={current.iconSize}
        className="transition-transform duration-200 group-hover:scale-105"
      />
    </div>
  ) : (
    <div
      className={cn(
        "inline-flex items-center select-none group shrink-0",
        current.gap,
        className
      )}
    >
      <NutriMentorIcon
        size={current.iconSize}
        className="transition-transform duration-200 group-hover:scale-105"
      />
      <span
        className={cn(
          "font-extrabold tracking-tight leading-none",
          current.textClass
        )}
      >
        <span className={variant === "light" ? "text-white" : "text-[#111111]"}>
          Nutri
        </span>
        <span className={variant === "light" ? "text-lime-300" : "text-emerald-600"}>
          Ment
        </span>
        <span className={variant === "light" ? "text-amber-300" : "text-[#FF6B2C]"}>
          or
        </span>
      </span>
    </div>
  )

  if (href) {
    return (
      <Link href={href} className="inline-flex items-center outline-none">
        {content}
      </Link>
    )
  }

  return content
}
