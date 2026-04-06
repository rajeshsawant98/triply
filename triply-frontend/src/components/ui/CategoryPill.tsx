const categoryColors: Record<string, string> = {
  food:          "bg-teal/20 text-teal dark:bg-teal/15 dark:text-teal-light",
  culture:       "bg-teal/15 text-teal dark:bg-teal/10 dark:text-teal-light",
  transport:     "bg-stone/20 text-stone dark:bg-stone/15 dark:text-pebble",
  accommodation: "bg-teal/25 text-teal dark:bg-teal/15 dark:text-teal-light",
  leisure:       "bg-teal/10 text-teal dark:bg-teal/10 dark:text-teal-light",
}

interface CategoryPillProps {
  category: string
}

export function CategoryPill({ category }: CategoryPillProps) {
  const key = category.toLowerCase()
  const colors = categoryColors[key] ?? "bg-pebble text-white"
  return (
    <span className={`inline-flex items-center rounded-chip px-2.5 py-0.5 text-xs font-medium capitalize ${colors}`}>
      {category}
    </span>
  )
}
