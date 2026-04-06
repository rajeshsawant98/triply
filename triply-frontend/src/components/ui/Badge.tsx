import type { TripStatus } from "triply-shared"

const statusConfig: Record<TripStatus, { label: string; classes: string }> = {
  planning: {
    label: "Planned",
    classes: "bg-teal/10 text-teal",
  },
  active: {
    label: "Active",
    classes: "bg-teal/20 text-teal",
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
