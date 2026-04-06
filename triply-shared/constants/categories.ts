export const BUDGET_CATEGORIES = [
  "food",
  "transport",
  "accommodation",
  "activities",
  "shopping",
  "buffer",
] as const

export type BudgetCategory = (typeof BUDGET_CATEGORIES)[number]

export const INTEREST_TAGS = [
  "Food & Dining",
  "Art & Museums",
  "History & Culture",
  "Nature & Outdoors",
  "Nightlife",
  "Shopping",
  "Architecture",
  "Temples & Religion",
  "Beaches",
  "Adventure Sports",
  "Local Markets",
  "Photography",
] as const

export const ACTIVITY_CATEGORIES = [
  "restaurant",
  "cafe",
  "museum",
  "landmark",
  "park",
  "shopping",
  "entertainment",
  "transport",
  "accommodation",
  "bar",
  "beach",
  "viewpoint",
] as const
