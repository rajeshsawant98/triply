const categoryColors: Record<string, string> = {
  food:          "bg-amber text-white",
  culture:       "bg-[#9B7FBD] text-white",
  transport:     "bg-stone text-white",
  accommodation: "bg-[#5B8A8A] text-white",
  leisure:       "bg-sage text-white",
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
