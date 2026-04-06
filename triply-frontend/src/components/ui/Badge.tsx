import type { TripStatus } from "triply-shared"

const statusConfig: Record<TripStatus, { label: string; classes: string }> = {
  planning: {
    label: "Planned",
    classes: "bg-terracotta/10 text-terracotta",
  },
  active: {
    label: "Active",
    classes: "bg-sage/10 text-sage",
  },
  completed: {
    label: "Completed",
    classes: "bg-stone/10 text-stone",
  },
}

interface BadgeProps {
  status: TripStatus
}

export function Badge({ status }: BadgeProps) {
  const { label, classes } = statusConfig[status]
  return (
    <span className={`inline-flex items-center rounded-chip px-3 py-0.5 text-xs font-medium tracking-wide uppercase ${classes}`}>
      {label}
    </span>
  )
}
