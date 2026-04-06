export const colors = {
  sand: "#F9F4F1",
  obsidian: "#1E1B18",
  ash: "#2D2926",
  slate: "#3D3833",
  terracotta: "#B35C44",
  terracottaHover: "#94442E",
  clay: "#4F4634",
  stone: "#8E8472",
  linen: "#EAE2D8",
  pebble: "#A39B8E",
  sage: "#6D8B74",
  amber: "#E8A045",
  white: "#FFFFFF",

  // Category colors
  food: "#E8A045",
  culture: "#9B7FBD",
  transport: "#8E8472",
  accommodation: "#5B8A8A",
  leisure: "#6D8B74",
} as const

export const radius = {
  card: 12,
  btn: 8,
  chip: 24,
} as const

export const shadow = {
  warm: {
    shadowColor: "#4F4634",
    shadowOpacity: 0.08,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
} as const
