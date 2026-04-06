import { useState, useEffect } from "react"
import { useParams, Link, useNavigate } from "react-router-dom"
import { useMutation, useQuery } from "@tanstack/react-query"
import { useItineraryStore } from "../stores/itineraryStore"
import { NavBar } from "../components/ui/NavBar"
import { Button } from "../components/ui/Button"
import { Card } from "../components/ui/Card"
import { Chip } from "../components/ui/Chip"
import { CategoryPill } from "../components/ui/CategoryPill"
import { createTrip, activateTrip, getTrip } from "triply-shared/api/tripApi"
import type { Activity } from "triply-shared"

function ActivityCard({ activity }: { activity: Activity }) {
  return (
    <Card className="p-4 mb-3">
      <div className="flex justify-between items-start mb-1">
        <span className="font-medium text-obsidian dark:text-sand">{activity.name}</span>
        <span className="text-teal font-semibold text-sm ml-2 shrink-0">
          ${activity.estimatedCost}
        </span>
      </div>
      <div className="flex items-center gap-2 mb-2">
        <span className="text-xs text-stone dark:text-pebble">
          {activity.startTime} – {activity.endTime}
        </span>
        <CategoryPill category={activity.category} />
      </div>
      <p className="text-sm text-stone dark:text-pebble italic leading-relaxed">
        {activity.whyRecommended}
      </p>
    </Card>
  )
}

function RefinementPanel() {
  const [open, setOpen] = useState(false)
  const [message, setMessage] = useState("")
  const quickActions = [
    "More budget-friendly",
    "Add a beach day",
    "Swap Day 3 activities",
    "Kid-friendly version",
    "Vegetarian food only",
  ]

  return (
    <div className="mt-8 rounded-card border border-linen dark:border-slate bg-white dark:bg-ash overflow-hidden">
      <button
        onClick={() => setOpen((o) => !o)}
        className="w-full flex items-center justify-between px-5 py-4 text-left"
      >
        <span className="font-serif text-base font-semibold text-obsidian dark:text-sand">
          Refine your itinerary
        </span>
        <svg
          xmlns="http://www.w3.org/2000/svg"
          className={`w-5 h-5 text-stone transition-transform duration-200 ${open ? "rotate-180" : ""}`}
          fill="none" viewBox="0 0 24 24" stroke="currentColor"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {open && (
        <div className="px-5 pb-5 border-t border-linen dark:border-slate">
          <div className="flex flex-wrap gap-2 mt-4 mb-4">
            {quickActions.map((a) => (
              <Chip key={a} onClick={() => setMessage(a)} selected={message === a}>
                {a}
              </Chip>
            ))}
          </div>
          <div className="flex gap-2">
            <input
              type="text"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Tell your concierge how to adjust…"
              className="
                flex-1 rounded-btn border border-linen bg-sand px-4 py-2.5 text-sm text-obsidian placeholder-stone
                focus:outline-none focus:ring-2 focus:ring-teal
                dark:bg-obsidian dark:border-slate dark:text-sand dark:placeholder-pebble
              "
            />
            <Button size="sm" disabled={!message.trim()}>Send</Button>
          </div>
        </div>
      )}
    </div>
  )
}

export default function ItineraryPage() {
  const { tripId } = useParams<{ tripId: string }>()
  const navigate = useNavigate()
  const itinerary = useItineraryStore((s) => s.itinerary)
  const setItinerary = useItineraryStore((s) => s.setItinerary)
  const isStreaming = useItineraryStore((s) => s.isStreaming)
  const [activeDay, setActiveDay] = useState(1)
  // tripId in the URL after streaming is the in-memory itinerary id (not yet persisted).
  // Only treat it as a saved trip id if it differs from the itinerary's own id.
  const [savedTripId, setSavedTripId] = useState<string | null>(
    tripId && tripId !== itinerary?.id ? tripId : null
  )

  // Fetch from backend when navigating directly (store is empty)
  const { data: tripData } = useQuery({
    queryKey: ["trip", tripId],
    queryFn: () => getTrip(tripId!),
    enabled: !!tripId && !itinerary && !isStreaming,
  })

  useEffect(() => {
    if (!tripData?.itinerary || !tripData?.trip) return
    const { trip, itinerary: saved } = tripData
    setItinerary({
      id: String(saved.id),
      destination: trip.destination,
      numDays: trip.numDays,
      totalEstimatedCost: trip.totalEstimatedCost,
      days: saved.days,
      summary: saved.summary,
      generatedAt: String(saved.generatedAt),
      version: saved.version,
    })
  }, [tripData, setItinerary])

  const saveMutation = useMutation({
    mutationFn: () => {
      if (!itinerary) throw new Error("No itinerary to save")
      return createTrip({
        destination: itinerary.destination,
        numDays: itinerary.days.length,
        totalEstimatedCost: itinerary.days.reduce((sum, d) => sum + d.totalCost, 0),
        itinerary,
      })
    },
    onSuccess: (trip) => {
      setSavedTripId(trip.id)
      navigate(`/itinerary/${trip.id}`, { replace: true })
    },
  })

  const activateMutation = useMutation({
    mutationFn: () => {
      if (!savedTripId) throw new Error("Trip must be saved before starting")
      return activateTrip(savedTripId)
    },
    onSuccess: () => {
      navigate(`/itinerary/${savedTripId}/wallet`)
    },
  })

  if (isStreaming) {
    return (
      <div className="min-h-screen bg-sand dark:bg-obsidian flex flex-col">
        <NavBar />
        <div className="flex-1 flex items-center justify-center">
          <div className="flex items-center gap-3 text-stone dark:text-pebble animate-pulse">
            <div className="w-5 h-5 rounded-full bg-teal/40 animate-ping" />
            <span>Curating your itinerary…</span>
          </div>
        </div>
      </div>
    )
  }

  if (!itinerary) {
    return (
      <div className="min-h-screen bg-sand dark:bg-obsidian flex flex-col">
        <NavBar />
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <p className="text-stone dark:text-pebble mb-4">No itinerary loaded.</p>
            <Link to="/">
              <Button variant="secondary">Start a new journey</Button>
            </Link>
          </div>
        </div>
      </div>
    )
  }

  const currentDay = itinerary.days.find((d) => d.dayNumber === activeDay) ?? itinerary.days[0]

  return (
    <div className="min-h-screen bg-sand dark:bg-obsidian flex flex-col">
      <NavBar />

      {/* Mobile map strip */}
      <div className="lg:hidden h-40 bg-linen dark:bg-slate flex items-center justify-center border-b border-linen dark:border-slate shrink-0">
        <span className="text-stone dark:text-pebble text-sm">Map View</span>
      </div>

      <main className="flex-1 max-w-screen-xl mx-auto w-full px-4 py-8 lg:px-8">
        {/* Header row */}
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 mb-6">
          <div>
            <h1 className="font-serif text-3xl font-bold text-obsidian dark:text-sand leading-tight">
              {itinerary.destination}
            </h1>
            <p className="text-stone dark:text-pebble mt-1 max-w-lg">{itinerary.summary}</p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <Button
              variant="secondary"
              size="sm"
              disabled={saveMutation.isPending || !!savedTripId}
              onClick={() => saveMutation.mutate()}
            >
              {saveMutation.isPending ? "Saving…" : savedTripId ? "Saved" : "Save journey"}
            </Button>
            <Button
              size="sm"
              disabled={!savedTripId || activateMutation.isPending}
              onClick={() => activateMutation.mutate()}
            >
              {activateMutation.isPending ? "Starting…" : "Start trip"}
            </Button>
            <Link to={`/itinerary/${savedTripId ?? tripId}/wallet`}>
              <Button variant="ghost" size="sm">Wallet</Button>
            </Link>
          </div>
        </div>

        <div className="flex gap-8">
          {/* Left: day list */}
          <div className="flex-1 min-w-0">
            {/* Day selector tabs */}
            <div className="flex gap-2 overflow-x-auto pb-2 mb-6 scrollbar-none">
              {itinerary.days.map((day) => (
                <button
                  key={day.dayNumber}
                  onClick={() => setActiveDay(day.dayNumber)}
                  className={`
                    shrink-0 rounded-chip px-4 py-2 text-sm font-medium transition-colors duration-150
                    ${activeDay === day.dayNumber
                      ? "bg-teal text-white"
                      : "bg-linen text-obsidian hover:bg-linen/70 dark:bg-ash dark:text-pebble dark:hover:bg-slate"
                    }
                  `}
                >
                  Day {day.dayNumber}
                </button>
              ))}
            </div>

            {/* Day theme */}
            {currentDay && (
              <>
                <h2 className="font-serif text-xl font-semibold text-obsidian dark:text-sand mb-4">
                  Day {currentDay.dayNumber} — {currentDay.theme}
                </h2>

                <div>
                  {currentDay.activities.map((activity) => (
                    <ActivityCard key={activity.id} activity={activity} />
                  ))}
                </div>

                <div className="mt-4 flex justify-between text-sm text-stone dark:text-pebble">
                  <span>Day total: <span className="text-teal font-semibold">${currentDay.totalCost}</span></span>
                  <span>~{currentDay.totalDistanceKm} km</span>
                </div>

                <RefinementPanel />
              </>
            )}
          </div>

          {/* Right: sticky map (desktop only) */}
          <div className="hidden lg:block w-[42%] shrink-0">
            <div className="sticky top-24">
              {/* Day filter chips */}
              <div className="flex flex-wrap gap-2 mb-3">
                <Chip selected={activeDay === 0} onClick={() => setActiveDay(0)}>All</Chip>
                {itinerary.days.map((d) => (
                  <Chip key={d.dayNumber} selected={activeDay === d.dayNumber} onClick={() => setActiveDay(d.dayNumber)}>
                    Day {d.dayNumber}
                  </Chip>
                ))}
              </div>
              {/* Map placeholder */}
              <div className="rounded-card border border-linen dark:border-slate bg-linen/50 dark:bg-ash aspect-[4/5] flex items-center justify-center">
                <div className="text-center text-stone dark:text-pebble">
                  <svg xmlns="http://www.w3.org/2000/svg" className="w-12 h-12 mx-auto mb-2 opacity-40" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" />
                  </svg>
                  <p className="text-sm">Map View</p>
                  <p className="text-xs mt-1 opacity-60">Google Maps integration coming soon</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Mobile floating chat button */}
      <button className="lg:hidden fixed bottom-6 right-6 w-14 h-14 rounded-full bg-teal text-white shadow-warm-md flex items-center justify-center hover:bg-teal-hover transition-colors">
        <svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
        </svg>
      </button>
    </div>
  )
}
