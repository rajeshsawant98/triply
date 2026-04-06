import { useQuery } from "@tanstack/react-query"
import { getTrips } from "triply-shared/api/tripApi"
import { Link } from "react-router-dom"

export default function MyTrips() {
  const { data: trips = [], isLoading, isError } = useQuery({
    queryKey: ["trips"],
    queryFn: getTrips,
  })

  if (isLoading) return <div className="p-8 text-gray-400">Loading trips…</div>
  if (isError) return <div className="p-8 text-red-500">Failed to load trips.</div>

  return (
    <main className="max-w-2xl mx-auto p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">My Trips</h1>
        <Link to="/" className="text-blue-600 hover:underline text-sm">+ New trip</Link>
      </div>

      {trips.length === 0 ? (
        <p className="text-gray-400">No saved trips yet. <Link to="/" className="text-blue-600 underline">Plan your first trip</Link>.</p>
      ) : (
        <div className="space-y-3">
          {trips.map((trip) => (
            <Link
              key={trip.id}
              to={`/itinerary/${trip.id}`}
              className="block rounded-xl border p-4 hover:border-blue-400 transition"
            >
              <div className="flex justify-between">
                <span className="font-medium">{trip.destination}</span>
                <span className="text-sm text-gray-500 capitalize">{trip.status}</span>
              </div>
              <p className="text-sm text-gray-500 mt-1">
                {trip.numDays} days · ${trip.totalEstimatedCost.toLocaleString()}
              </p>
            </Link>
          ))}
        </div>
      )}
    </main>
  )
}
