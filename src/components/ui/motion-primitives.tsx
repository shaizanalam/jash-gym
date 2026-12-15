"use client"

import * as React from "react"
import {
  motion,
  useSpring,
  useTransform,
  type Variants,
} from "motion/react"

/**
 * AnimatedGroup (inspired by ibelick/motion-primitives)
 * Orchestrates smooth spring-based staggered entrances for bento grids and lists.
 */
export function AnimatedGroup({
  children,
  className,
  preset = "blur-slide",
  staggerDelay = 0.055,
}: {
  children: React.ReactNode
  className?: string
  preset?: "slide" | "scale" | "blur-slide"
  staggerDelay?: number
}) {
  const containerVariants: Variants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: staggerDelay,
      },
    },
  }

  const itemVariants: Variants =
    preset === "scale"
      ? {
          hidden: { opacity: 0, scale: 0.94, y: 12 },
          visible: {
            opacity: 1,
            scale: 1,
            y: 0,
            transition: { type: "spring", stiffness: 360, damping: 28 },
          },
        }
      : preset === "blur-slide"
      ? {
          hidden: { opacity: 0, y: 16, filter: "blur(6px)" },
          visible: {
            opacity: 1,
            y: 0,
            filter: "blur(0px)",
            transition: { type: "spring", stiffness: 340, damping: 28 },
          },
        }
      : {
          hidden: { opacity: 0, y: 16 },
          visible: {
            opacity: 1,
            y: 0,
            transition: { type: "spring", stiffness: 360, damping: 28 },
          },
        }

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className={className}
    >
      {React.Children.map(children, (child, idx) =>
        child ? (
          <motion.div key={idx} variants={itemVariants}>
            {child}
          </motion.div>
        ) : null
      )}
    </motion.div>
  )
}

/**
 * TextEffect (inspired by ibelick/motion-primitives)
 * Smooth word-by-word blur + spring slide entrance for headings.
 */
export function TextEffect({
  children,
  className,
  delay = 0,
}: {
  children: string
  className?: string
  delay?: number
}) {
  const words = children.split(" ")

  return (
    <span className={className}>
      {words.map((word, i) => (
        <motion.span
          key={`${word}-${i}`}
          initial={{ opacity: 0, y: 10, filter: "blur(4px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          transition={{
            type: "spring",
            stiffness: 380,
            damping: 28,
            delay: delay + i * 0.045,
          }}
          className="inline-block mr-[0.26em] last:mr-0"
        >
          {word}
        </motion.span>
      ))}
    </span>
  )
}

/**
 * SpringNumber (inspired by ibelick/motion-primitives AnimatedNumber)
 * Uses Motion spring physics for ultra-smooth calorie and macro transitions.
 */
export function SpringNumber({
  value,
  decimals = 0,
  className,
}: {
  value: number
  decimals?: number
  className?: string
}) {
  const spring = useSpring(0, { stiffness: 120, damping: 22, mass: 0.8 })
  const display = useTransform(spring, (current) =>
    decimals > 0 ? current.toFixed(decimals) : Math.round(current).toLocaleString()
  )

  React.useEffect(() => {
    spring.set(value)
  }, [spring, value])

  return <motion.span className={className}>{display}</motion.span>
}

/**
 * SpringCard
 * Tactile spring hover and press card wrapper.
 */
export function SpringCard({
  children,
  className,
}: {
  children: React.ReactNode
  className?: string
}) {
  return (
    <motion.div
      whileHover={{ y: -3, scale: 1.01 }}
      whileTap={{ scale: 0.98 }}
      transition={{ type: "spring", stiffness: 450, damping: 26 }}
      className={className}
    >
      {children}
    </motion.div>
  )
}
