import { useEffect } from "react"
import { useLocation, useNavigate } from "react-router-dom"
import { useSSEStream } from "../hooks/useSSEStream"
import { useItineraryStore } from "../stores/itineraryStore"

export default function Generating() {
  const location = useLocation()
  const navigate = useNavigate()
  const { start } = useSSEStream()
  const streamedDays = useItineraryStore((s) => s.streamedDays)
  const isStreaming = useItineraryStore((s) => s.isStreaming)
  const itinerary = useItineraryStore((s) => s.itinerary)
  const prompt = (location.state as { prompt?: string } | null)?.prompt ?? ""

  useEffect(() => {
    if (!prompt) {
      navigate("/", { replace: true })
      return
    }
    start(prompt)
    // cleanup is handled inside useSSEStream (aborts the fetch on unmount)
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  const numDays = itinerary?.numDays ?? 5
  const loadedCount = streamedDays.length

  return (
    <div className="min-h-screen bg-sand dark:bg-obsidian flex flex-col items-center justify-center px-4">
      {/* Animated wordmark */}
      <div className="mb-8 flex items-center justify-center w-20 h-20 rounded-full border-2 border-terracotta/30 animate-pulse">
        <span className="font-serif text-4xl font-bold text-terracotta">T</span>
      </div>

      <h2 className="font-serif text-2xl font-semibold text-clay dark:text-sand mb-2 text-center">
        {itinerary?.destination ? `Planning your ${itinerary.destination} trip…` : "Curating your journey…"}
      </h2>
      <p className="text-stone dark:text-pebble text-sm text-center max-w-sm mb-4">
        Finding the best places and building your personalised day-by-day itinerary
      </p>

      {loadedCount > 0 && (
        <p className="text-terracotta text-sm font-medium mb-8">
          Day {loadedCount} of {numDays} ready
        </p>
      )}

      {/* Day cards — skeleton or populated */}
      <div className="w-full max-w-2xl space-y-4">
        {Array.from({ length: Math.max(numDays, 3) }).map((_, i) => {
          const day = streamedDays[i]
          return day ? (
            <div
              key={i}
              className="rounded-card border border-linen bg-white dark:bg-ash dark:border-slate p-5"
            >
              <p className="text-xs font-semibold uppercase tracking-wider text-terracotta mb-1">
                Day {day.dayNumber}
              </p>
              <p className="font-semibold text-clay dark:text-sand mb-2">{day.theme}</p>
              <p className="text-stone dark:text-pebble text-sm">
                {day.activities.length} activities · est. ${day.totalCost.toFixed(0)}
              </p>
            </div>
          ) : (
            <div
              key={i}
              className="rounded-card border border-linen bg-white dark:bg-ash dark:border-slate p-5 animate-pulse"
            >
              <div className="h-4 bg-linen dark:bg-slate rounded-full w-1/3 mb-3" />
              <div className="space-y-2">
                <div className="h-3 bg-linen dark:bg-slate rounded-full w-full" />
                <div className="h-3 bg-linen dark:bg-slate rounded-full w-4/5" />
                <div className="h-3 bg-linen dark:bg-slate rounded-full w-3/5" />
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
