import { useState } from "react"
import { Link } from "react-router-dom"
import { useQuery } from "@tanstack/react-query"
import { getTrips } from "triply-shared/api/tripApi"
import type { TripStatus } from "triply-shared"
import { NavBar } from "../components/ui/NavBar"
import { Button } from "../components/ui/Button"
import { Badge } from "../components/ui/Badge"
import { Card } from "../components/ui/Card"

const FILTERS: { label: string; value: TripStatus | "all" }[] = [
  { label: "All", value: "all" },
  { label: "Planned", value: "planning" },
  { label: "Active", value: "active" },
  { label: "Completed", value: "completed" },
]

const DESTINATION_GRADIENTS = [
  "from-terracotta/30 to-amber/20",
  "from-sage/30 to-terracotta/10",
  "from-amber/30 to-sage/10",
  "from-stone/20 to-terracotta/20",
  "from-terracotta/20 to-sage/20",
]

function TripCard({ trip, index }: { trip: ReturnType<typeof getTrips> extends Promise<infer T> ? T[number] : never; index: number }) {
  const gradient = DESTINATION_GRADIENTS[index % DESTINATION_GRADIENTS.length]
  return (
    <Link to={`/itinerary/${trip.id}`}>
      <Card className="overflow-hidden hover:shadow-warm-md transition-shadow duration-200 group">
        {/* Thumbnail */}
        <div className={`h-36 bg-gradient-to-br ${gradient} flex items-end p-4`}>
          <span className="font-serif text-lg font-semibold text-clay dark:text-sand drop-shadow-sm">
            {trip.destination}
          </span>
        </div>
        {/* Info */}
        <div className="p-4 flex items-center justify-between">
          <div>
            <p className="text-sm text-stone dark:text-pebble">
              {trip.numDays} days · ${trip.totalEstimatedCost.toLocaleString()}
            </p>
          </div>
          <Badge status={trip.status} />
        </div>
      </Card>
    </Link>
  )
}

function EmptyState() {
  return (
    <div className="col-span-full flex flex-col items-center justify-center py-24 text-center">
      <div className="w-16 h-16 rounded-full bg-linen dark:bg-ash flex items-center justify-center mb-6">
        <svg xmlns="http://www.w3.org/2000/svg" className="w-8 h-8 text-stone dark:text-pebble" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064" />
        </svg>
      </div>
      <h3 className="font-serif text-xl font-semibold text-clay dark:text-sand mb-2">
        No journeys yet
      </h3>
      <p className="text-stone dark:text-pebble text-sm mb-6 max-w-xs">
        Your curated itineraries will appear here once you plan your first trip.
      </p>
      <Link to="/">
        <Button>Plan your first journey →</Button>
      </Link>
    </div>
  )
}

export default function MyTrips() {
  const [filter, setFilter] = useState<TripStatus | "all">("all")

  const { data: trips = [], isLoading, isError } = useQuery({
    queryKey: ["trips"],
    queryFn: getTrips,
  })

  const filtered = filter === "all" ? trips : trips.filter((t) => t.status === filter)

  return (
    <div className="min-h-screen bg-sand dark:bg-obsidian flex flex-col">
      <NavBar />

      <main className="flex-1 max-w-screen-xl mx-auto w-full px-4 py-10 lg:px-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <h1 className="font-serif text-3xl font-bold text-clay dark:text-sand">
            My Journeys
          </h1>
          <Link to="/">
            <Button size="sm">Plan a new journey →</Button>
          </Link>
        </div>

        {/* Filter tabs */}
        <div className="flex gap-2 mb-8 overflow-x-auto pb-1">
          {FILTERS.map(({ label, value }) => (
            <button
              key={value}
              onClick={() => setFilter(value)}
              className={`
                shrink-0 rounded-chip px-5 py-2 text-sm font-medium transition-colors duration-150
                ${filter === value
                  ? "bg-terracotta text-white"
                  : "bg-linen text-clay hover:bg-linen/70 dark:bg-ash dark:text-pebble dark:hover:bg-slate"
                }
              `}
            >
              {label}
            </button>
          ))}
        </div>

        {/* States */}
        {isLoading && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {[1, 2, 3].map((i) => (
              <Card key={i} className="overflow-hidden animate-pulse">
                <div className="h-36 bg-linen dark:bg-slate" />
                <div className="p-4 space-y-2">
                  <div className="h-3 bg-linen dark:bg-slate rounded-full w-2/3" />
                  <div className="h-3 bg-linen dark:bg-slate rounded-full w-1/3" />
                </div>
              </Card>
            ))}
          </div>
        )}

        {isError && (
          <p className="text-sm text-stone dark:text-pebble">
            Could not load journeys. Make sure the backend is running.
          </p>
        )}

        {!isLoading && !isError && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {filtered.length === 0 ? (
              <EmptyState />
            ) : (
              filtered.map((trip, i) => (
                <TripCard key={trip.id} trip={trip} index={i} />
              ))
            )}
          </div>
        )}
      </main>
    </div>
  )
}
