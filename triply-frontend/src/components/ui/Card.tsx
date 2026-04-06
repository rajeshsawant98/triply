import { HTMLAttributes } from "react"

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  elevated?: boolean
}

export function Card({ elevated = false, className = "", children, ...props }: CardProps) {
  return (
    <div
      className={`
        rounded-card border border-linen bg-white shadow-warm
        dark:border-slate dark:bg-ash dark:shadow-none
        ${elevated ? "shadow-warm-md dark:border-pebble/20" : ""}
        ${className}
      `}
      {...props}
    >
      {children}
    </div>
  )
}
