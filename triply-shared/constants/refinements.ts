export const REFINEMENT_CHIPS = [
  "More budget friendly",
  "Add nightlife",
  "Less walking",
  "More relaxed",
  "More nature",
  "Add more food spots",
  "More cultural experiences",
  "Family friendly",
] as const

export type RefinementChip = (typeof REFINEMENT_CHIPS)[number]
