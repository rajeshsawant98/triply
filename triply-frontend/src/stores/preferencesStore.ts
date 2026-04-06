import { create } from "zustand"
import { persist } from "zustand/middleware"

interface UserPreferences {
  interests: string[]
  dietaryPreferences: string[]
  budgetSensitivity: "budget" | "moderate" | "premium" | null
  travelPace: "relaxed" | "balanced" | "packed" | null
  groupType: "solo" | "couple" | "friends" | "family" | null
}

interface PreferencesStore {
  preferences: UserPreferences
  setPreferences: (prefs: Partial<UserPreferences>) => void
}

const defaultPreferences: UserPreferences = {
  interests: [],
  dietaryPreferences: [],
  budgetSensitivity: null,
  travelPace: null,
  groupType: null,
}

export const usePreferencesStore = create<PreferencesStore>()(
  persist(
    (set) => ({
      preferences: defaultPreferences,
      setPreferences: (prefs) =>
        set((state) => ({
          preferences: { ...state.preferences, ...prefs },
        })),
    }),
    { name: "triply-preferences" }
  )
)
