export interface TripRequest {
  destination: string
  numDays: number
  budget?: number
  budgetLabel?: "budget" | "moderate" | "premium"
  season?: string
  startDate?: string
  interests: string[]
  mustVisit: string[]
  exclusions: string[]
  transportMode?: "transit" | "car" | "walking" | "mixed"
  hotelArea?: string
  dietaryPreferences: string[]
  travelPace?: "relaxed" | "balanced" | "packed"
  groupType?: "solo" | "couple" | "friends" | "family"
  rawPrompt: string
}

export interface Activity {
  id: string
  placeId?: string
  name: string
  category: string
  startTime: string
  endTime: string
  durationMinutes: number
  estimatedCost: number
  address: string
  lat: number
  lng: number
  whyRecommended: string
  googleMapsUrl?: string
  actualCost?: number
  isBudgetAdjusted?: boolean
}

export interface ItineraryDay {
  dayNumber: number
  date?: string
  theme: string
  activities: Activity[]
  totalCost: number
  totalDistanceKm: number
  notes?: string
}

export interface Itinerary {
  id: string
  destination: string
  numDays: number
  days: ItineraryDay[]
  totalEstimatedCost: number
  summary: string
  generatedAt: string
  version: number
}

export type TripStatus = "planning" | "active" | "completed"

export interface Trip {
  id: string
  destination: string
  numDays: number
  totalEstimatedCost: number
  status: TripStatus
  itineraryId?: string
  createdAt: string
  updatedAt: string
}
