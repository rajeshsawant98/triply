import axios from "axios"
import type { TripRequest, ItineraryDay, ChatTurn } from "../types"

const BASE_URL = (typeof process !== "undefined" && process.env?.TRIPLY_API_URL) || "http://localhost:8000"

export interface PlanTripOptions {
  request: TripRequest
  preferences?: Record<string, unknown>
  onDay: (day: ItineraryDay) => void
  onDone: () => void
  onError: (error: Error) => void
}

/**
 * Stream a new itinerary via SSE. Calls onDay as each day arrives.
 * Returns a cleanup function to close the connection.
 */
export function planTrip(options: PlanTripOptions): () => void {
  const { request, preferences, onDay, onDone, onError } = options

  const controller = new AbortController()

  void (async () => {
    try {
      const response = await fetch(`${BASE_URL}/plan`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ request, preferences }),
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
          if (line.startsWith("data: ")) {
            const json = line.slice(6).trim()
            if (json === "[DONE]") {
              onDone()
              return
            }
            try {
              const day = JSON.parse(json) as ItineraryDay
              onDay(day)
            } catch {
              // partial chunk — keep buffering
            }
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
