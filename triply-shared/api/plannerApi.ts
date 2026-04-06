import axios from "axios"
import type { TripRequest, ItineraryDay, ChatTurn } from "../types"

const BASE_URL = (typeof process !== "undefined" && process.env?.TRIPLY_API_URL) || "http://localhost:8000"

export interface ItineraryMeta {
  id: string
  destination: string
  numDays: number
  summary: string
  generatedAt: string
  version: number
  totalEstimatedCost: number
}

export interface PlanTripOptions {
  /** Full TripRequest or just rawPrompt — backend extracts intent for missing fields. */
  request: Pick<TripRequest, "rawPrompt"> & Partial<TripRequest>
  preferences?: Record<string, unknown>
  onMeta?: (meta: ItineraryMeta) => void
  onDay: (day: ItineraryDay) => void
  onDone: () => void
  onError: (error: Error) => void
}

/**
 * Stream a new itinerary via SSE.
 * - First event: itinerary metadata (_type === "meta")
 * - Subsequent events: ItineraryDay objects
 * - Final event: "[DONE]"
 * Returns a cleanup function to abort the stream.
 */
export function planTrip(options: PlanTripOptions): () => void {
  const { request, preferences, onMeta, onDay, onDone, onError } = options

  const controller = new AbortController()

  const body = {
    request: {
      destination: "",
      numDays: 5,
      interests: [],
      mustVisit: [],
      exclusions: [],
      dietaryPreferences: [],
      ...request,
      // backend expects snake_case via Pydantic alias — send camelCase, FastAPI handles it
      raw_prompt: request.rawPrompt,
      num_days: request.numDays ?? 5,
    },
    preferences,
  }

  void (async () => {
    try {
      const response = await fetch(`${BASE_URL}/plan`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
        signal: controller.signal,
      })

      if (!response.ok || !response.body) {
        throw new Error(`HTTP ${response.status}`)
      }

      const reader = response.body.getReader()
      const decoder = new TextDecoder()
      let buffer = ""

      while (true) {
        const { done, value } = await reader.read()
        if (done) break

        buffer += decoder.decode(value, { stream: true })
        const lines = buffer.split("\n")
        buffer = lines.pop() ?? ""

        for (const line of lines) {
          if (!line.startsWith("data: ")) continue
          const payload = line.slice(6).trim()
          if (payload === "[DONE]") {
            onDone()
            return
          }
          try {
            const parsed = JSON.parse(payload) as Record<string, unknown>
            if (parsed._type === "meta") {
              onMeta?.(parsed as unknown as ItineraryMeta)
            } else {
              onDay(parsed as unknown as ItineraryDay)
            }
          } catch {
            // ignore malformed event
          }
        }
      }
      onDone()
    } catch (err) {
      if ((err as Error).name !== "AbortError") {
        onError(err instanceof Error ? err : new Error(String(err)))
      }
    }
  })()

  return () => controller.abort()
}

export interface RefineOptions {
  tripId: string
  sessionId: string
  history: ChatTurn[]
  currentItinerary: object
  userMessage: string
}

/**
 * Send a conversational refinement. Returns only the changed days.
 */
export async function refineTrip(options: RefineOptions): Promise<ItineraryDay[]> {
  const response = await axios.post<ItineraryDay[]>(`${BASE_URL}/refine`, options)
  return response.data
}
