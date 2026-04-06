import { create } from "zustand"
import type { Itinerary, ItineraryDay } from "triply-shared"

interface ItineraryStore {
  itinerary: Itinerary | null
  isStreaming: boolean
  streamedDays: ItineraryDay[]
  setItinerary: (itinerary: Itinerary) => void
  appendDay: (day: ItineraryDay) => void
  patchDays: (changedDays: ItineraryDay[]) => void
  setStreaming: (isStreaming: boolean) => void
  reset: () => void
}

export const useItineraryStore = create<ItineraryStore>((set) => ({
  itinerary: null,
  isStreaming: false,
  streamedDays: [],

  setItinerary: (itinerary) => set({ itinerary, streamedDays: [] }),

  appendDay: (day) =>
    set((state) => ({
      streamedDays: [...state.streamedDays, day],
      itinerary: state.itinerary
        ? { ...state.itinerary, days: [...state.itinerary.days, day] }
        : null,
    })),

  patchDays: (changedDays) =>
    set((state) => {
      if (!state.itinerary) return {}
      const dayMap = new Map(changedDays.map((d) => [d.dayNumber, d]))
      return {
        itinerary: {
          ...state.itinerary,
          days: state.itinerary.days.map((d) => dayMap.get(d.dayNumber) ?? d),
        },
      }
    }),

  setStreaming: (isStreaming) => set({ isStreaming }),

  reset: () => set({ itinerary: null, isStreaming: false, streamedDays: [] }),
}))
