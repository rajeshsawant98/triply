import { useEffect, useRef } from "react"
import { useNavigate } from "react-router-dom"
import { planTrip } from "triply-shared/api/plannerApi"
import type { ItineraryMeta } from "triply-shared/api/plannerApi"
import { useItineraryStore } from "../stores/itineraryStore"
import type { Itinerary } from "triply-shared"

/**
 * Start an SSE itinerary stream for the given raw prompt.
 * Populates itineraryStore and navigates to /itinerary when complete.
 * Call start() once — it manages its own cleanup on unmount.
 */
export function useSSEStream() {
  const { setItinerary, appendDay, setStreaming, reset } = useItineraryStore()
  const navigate = useNavigate()
  const cleanupRef = useRef<(() => void) | null>(null)

  function start(rawPrompt: string) {
    reset()
    setStreaming(true)

    cleanupRef.current = planTrip({
      request: { rawPrompt },
      onMeta: (meta: ItineraryMeta) => {
        const skeleton: Itinerary = {
          id: meta.id,
          destination: meta.destination,
          numDays: meta.numDays,
          summary: meta.summary,
          generatedAt: meta.generatedAt,
          version: meta.version,
          totalEstimatedCost: meta.totalEstimatedCost,
          days: [],
        }
        setItinerary(skeleton)
      },
      onDay: (day) => appendDay(day),
      onDone: () => {
        setStreaming(false)
        const id = useItineraryStore.getState().itinerary?.id ?? "new"
        navigate(`/itinerary/${id}`)
      },
      onError: (err) => {
        setStreaming(false)
        console.error("Stream error:", err)
      },
    })
  }

  useEffect(() => {
    return () => {
      cleanupRef.current?.()
    }
  }, [])

  return { start }
}
