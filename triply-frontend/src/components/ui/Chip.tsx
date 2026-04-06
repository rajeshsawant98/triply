import { ButtonHTMLAttributes } from "react"

interface ChipProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  selected?: boolean
}

export function Chip({ selected = false, className = "", children, ...props }: ChipProps) {
  return (
    <button
      className={`
        inline-flex items-center rounded-chip px-4 py-1.5 text-sm font-medium transition-colors duration-150
        ${selected
          ? "bg-terracotta text-white"
          : "bg-linen text-clay hover:bg-linen/70 dark:bg-ash dark:text-pebble dark:hover:bg-slate"
        }
        ${className}
      `}
      {...props}
    >
      {children}
    </button>
  )
}
