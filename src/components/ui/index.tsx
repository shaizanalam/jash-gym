"use client"

import * as React from "react"
import { createPortal } from "react-dom"
import { clsx, type ClassValue } from "clsx"
import { X } from "lucide-react"

export function cn(...inputs: ClassValue[]) {
  return inputs.filter(Boolean).join(" ")
}

export { LiquidGlassCard, LiquidGlassButton } from "./liquid-glass"
export { AiButton } from "./ai-button"
export { HamsterLoader } from "./hamster-loader"
export { SmoothPageTransition, AnimeEntrance, CountUpNumber } from "./anime-motion"
export { AnimatedGroup, TextEffect, SpringNumber, SpringCard } from "./motion-primitives"

// Premium Button component with 150-200ms transitions and tactile response
export function Button({
  children,
  className,
  variant = "default",
  size = "default",
  disabled,
  asChild,
  ...props
}: {
  children?: React.ReactNode
  className?: string
  variant?: "default" | "primary" | "secondary" | "outline" | "ghost" | "destructive" | "accent" | "subtle" | "glass"
  size?: "default" | "sm" | "lg" | "icon"
  disabled?: boolean
  asChild?: boolean
} & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  const variants = {
    primary:
      "bg-grad-blue text-white font-bold shadow-[0_8px_20px_-4px_rgba(29,99,237,0.45)] hover:brightness-105 active:scale-[0.98] rounded-full",
    default:
      "bg-[#111111] text-white hover:bg-[#27272A] active:scale-[0.98] shadow-sm rounded-full",
    accent:
      "bg-grad-orange text-white font-bold shadow-[0_8px_20px_-4px_rgba(255,81,47,0.4)] hover:brightness-105 active:scale-[0.98] rounded-full",
    glass:
      "bg-white/90 backdrop-blur-md text-[#111111] border border-black/10 hover:bg-white shadow-sm active:scale-[0.98]",
    secondary:
      "bg-[#F0F2F7] text-[#111111] hover:bg-[#E4E7EF] border border-black/5 active:scale-[0.98]",
    outline:
      "border border-black/15 bg-white text-[#111111] hover:bg-[#F5F6FA] active:scale-[0.98]",
    ghost:
      "text-[#71717A] hover:text-[#111111] hover:bg-black/5 active:scale-[0.98]",
    subtle:
      "bg-[#F5F6FA] text-[#52525B] hover:text-[#111111] hover:bg-[#ECEEF4] border border-transparent",
    destructive:
      "bg-rose-500/10 text-rose-600 border border-rose-500/25 hover:bg-rose-500/15 active:scale-[0.98]",
  }

  const sizes = {
    default: "min-h-[40px] px-3.5 py-2 text-xs font-semibold rounded-xl",
    sm: "min-h-[34px] px-3 py-1.5 text-xs font-medium rounded-lg",
    lg: "min-h-[46px] px-5 py-2.5 text-sm font-semibold rounded-xl",
    icon: "h-9 w-9 p-0 flex items-center justify-center rounded-xl",
  }

  const combinedClasses = cn(
    "inline-flex items-center justify-center gap-2 transition-all duration-150 ease-out touch-manipulation",
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4A5C6A] focus-visible:ring-offset-1 focus-visible:ring-offset-[#06141B]",
    "disabled:opacity-40 disabled:pointer-events-none cursor-pointer select-none",
    variants[variant] || variants.default,
    sizes[size] || sizes.default,
    className
  )

  if (asChild && React.isValidElement(children)) {
    return React.cloneElement(children as React.ReactElement<{ className?: string }>, {
      className: cn(combinedClasses, (children.props as any)?.className),
    })
  }

  return (
    <button
      className={combinedClasses}
      disabled={disabled}
      {...props}
    >
      {children}
    </button>
  )
}

// Crisp Elevated Card component matching Gradient Fitness aesthetic
export function Card({
  className,
  children,
  hoverable,
  glass,
  ...props
}: {
  hoverable?: boolean
  glass?: boolean
} & React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-[24px] bg-white text-[#111111] border border-black/[0.05] shadow-[0_6px_24px_-6px_rgba(17,17,17,0.06)]",
        glass && "bg-white/95 backdrop-blur-md",
        hoverable && "transition-all duration-200 hover:shadow-[0_12px_30px_-8px_rgba(17,17,17,0.1)] hover:-translate-y-0.5 cursor-pointer",
        className
      )}
      {...props}
    >
      <div className="relative z-10">{children}</div>
    </div>
  )
}

export function CardHeader({
  className,
  children,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn("p-4 sm:p-5 pb-3 flex flex-col space-y-1", className)} {...props}>
      {children}
    </div>
  )
}

export function CardTitle({
  className,
  children,
  ...props
}: React.HTMLAttributes<HTMLHeadingElement>) {
  return (
    <h3
      className={cn("text-sm sm:text-base font-bold tracking-tight text-[#111111]", className)}
      {...props}
    >
      {children}
    </h3>
  )
}

export function CardDescription({
  className,
  children,
  ...props
}: React.HTMLAttributes<HTMLParagraphElement>) {
  return (
    <p className={cn("text-xs text-[#71717A] leading-relaxed", className)} {...props}>
      {children}
    </p>
  )
}

export function CardContent({
  className,
  children,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn("p-4 sm:p-5 pt-0", className)} {...props}>
      {children}
    </div>
  )
}

export function CardFooter({
  className,
  children,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn("p-4 sm:p-5 pt-0 flex items-center", className)} {...props}>
      {children}
    </div>
  )
}

// Refined Input component with dark slate capsule style matching design
export function Input({
  className,
  type,
  ...props
}: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      type={type}
      className={cn(
        "flex h-11 w-full rounded-2xl bg-[#F5F6FA] px-4 py-2.5 text-sm text-[#111111]",
        "border border-black/10 placeholder:text-[#71717A]/70",
        "transition-all duration-150",
        "focus-visible:outline-none focus-visible:border-[#1D63ED] focus-visible:ring-2 focus-visible:ring-[#1D63ED]/20",
        "disabled:cursor-not-allowed disabled:opacity-50",
        className
      )}
      {...props}
    />
  )
}

// Textarea component
export function Textarea({
  className,
  ...props
}: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      className={cn(
        "flex min-h-[80px] w-full rounded-2xl bg-[#F5F6FA] px-3.5 py-2.5 text-xs sm:text-sm text-[#111111]",
        "border border-black/10 placeholder:text-[#71717A]/70",
        "transition-colors duration-150",
        "focus-visible:outline-none focus-visible:border-[#1D63ED] focus-visible:ring-2 focus-visible:ring-[#1D63ED]/20",
        "disabled:cursor-not-allowed disabled:opacity-50",
        className
      )}
      {...props}
    />
  )
}

// Compact Badge component
export function Badge({
  className,
  variant = "default",
  children,
  ...props
}: {
  variant?: "default" | "secondary" | "outline" | "success" | "warning" | "amber" | "cyan" | "violet" | "destructive" | "info"
  children?: React.ReactNode
} & React.HTMLAttributes<HTMLDivElement>) {
  const variants = {
    default: "bg-[#111111] text-white",
    secondary: "bg-[#F0F2F7] text-[#111111]",
    outline: "border border-black/15 text-[#52525B] bg-white",
    success: "bg-[#7ED321]/15 text-[#4A8B0C] border border-[#7ED321]/30",
    warning: "bg-[#FF6B2C]/15 text-[#D9480F] border border-[#FF6B2C]/30",
    amber: "bg-[#FF6B2C]/15 text-[#D9480F] border border-[#FF6B2C]/30",
    cyan: "bg-[#0099FF]/15 text-[#1D63ED] border border-[#0099FF]/30",
    violet: "bg-violet-500/15 text-violet-700 border border-violet-500/30",
    destructive: "bg-rose-500/15 text-rose-600 border border-rose-500/30",
    info: "bg-[#0099FF]/15 text-[#1D63ED] border border-[#0099FF]/30",
  }

  return (
    <div
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-medium tracking-tight select-none",
        variants[variant] || variants.default,
        className
      )}
      {...props}
    >
      {children}
    </div>
  )
}

// Progress Bar component
export function Progress({
  value = 0,
  max = 100,
  className,
  barClassName,
}: {
  value?: number
  max?: number
  className?: string
  barClassName?: string
}) {
  const percentage = Math.min(Math.max(0, (value / (max || 1)) * 100), 100)
  return (
    <div
      className={cn("h-2 w-full overflow-hidden rounded-full bg-[#F0F2F7]", className)}
      role="progressbar"
      aria-valuenow={value}
      aria-valuemin={0}
      aria-valuemax={max}
    >
      <div
        className={cn("h-full transition-all duration-300 ease-out rounded-full bg-[#FF6B2C]", barClassName)}
        style={{ width: `${percentage}%` }}
      />
    </div>
  )
}

// Label component
export function Label({
  children,
  className,
}: {
  children?: React.ReactNode
  className?: string
}) {
  return (
    <label className={cn("text-xs font-semibold text-[#52525B] block", className)}>
      {children}
    </label>
  )
}

// Separator component
export function Separator({ className }: { className?: string }) {
  return (
    <div
      className={cn("relative my-3 flex h-[1px] w-full shrink-0 bg-black/[0.06]", className)}
    />
  )
}

// Switch component
export function Switch({
  checked,
  className,
  onCheckedChange,
  ...props
}: {
  checked?: boolean
  className?: string
  onCheckedChange?: (checked: boolean) => void
} & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onCheckedChange?.(!checked)}
      className={cn(
        "peer inline-flex h-6 w-10 shrink-0 cursor-pointer touch-manipulation items-center rounded-full border border-transparent transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D63ED]/30 disabled:pointer-events-none disabled:opacity-50",
        checked ? "bg-grad-blue" : "bg-[#E4E7EF]",
        className
      )}
      {...props}
    >
      <span
        className={cn(
          "pointer-events-none block h-4 w-4 rounded-full bg-white shadow-sm transition-transform duration-150",
          checked ? "translate-x-5" : "translate-x-1"
        )}
      />
    </button>
  )
}

// Avatar component
export function Avatar({
  className,
  children,
}: {
  className?: string
  children?: React.ReactNode
}) {
  return (
    <div
      className={cn(
        "h-9 w-9 rounded-full flex items-center justify-center font-bold text-xs bg-grad-orange text-white shadow-xs",
        className
      )}
    >
      {children}
    </div>
  )
}

// Skeleton loading component
export function Skeleton({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "animate-pulse rounded-2xl bg-[#E4E7EF]",
        className
      )}
      {...props}
    />
  )
}

// BottomSheet / Modal component
export function BottomSheet({
  isOpen,
  onClose,
  title,
  subtitle,
  children,
  className,
}: {
  isOpen: boolean
  onClose: () => void
  title?: string
  subtitle?: string
  children: React.ReactNode
  className?: string
}) {
  React.useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden"
    } else {
      document.body.style.overflow = ""
    }
    return () => {
      document.body.style.overflow = ""
    }
  }, [isOpen])

  if (!isOpen || typeof document === "undefined") return null

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div
        className="fixed inset-0 bg-black/75 backdrop-blur-xs transition-opacity duration-150 touch-none"
        onClick={onClose}
      />
      <div
        className={cn(
          "relative z-50 w-full max-w-lg bg-white border border-black/5 rounded-t-[28px] sm:rounded-[28px] shadow-2xl max-h-[85dvh] flex flex-col overflow-hidden animate-sheet-slide-up",
          className
        )}
      >
        <div className="flex items-center justify-between p-4 px-5 border-b border-black/[0.06] shrink-0">
          <div>
            {title && <h3 className="text-sm font-bold text-[#111111]">{title}</h3>}
            {subtitle && <p className="text-xs text-[#71717A] mt-0.5">{subtitle}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="p-2 min-h-[40px] min-w-[40px] flex items-center justify-center rounded-full text-[#71717A] hover:text-[#111111] hover:bg-[#F5F6FA] transition-colors touch-manipulation"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="p-5 pb-[max(1.25rem,var(--safe-area-inset-bottom,env(safe-area-inset-bottom,0px)))] flex-1 min-h-0 overflow-y-auto ios-scroll">
          {children}
        </div>
      </div>
    </div>,
    document.body
  )
}

export { NutriMentorLogo, NutriMentorIcon } from "./logo"
