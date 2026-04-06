import { useParams } from "react-router-dom"
import { useItineraryStore } from "../stores/itineraryStore"

export default function ItineraryPage() {
  const { tripId } = useParams<{ tripId: string }>()
  const itinerary = useItineraryStore((s) => s.itinerary)
  const isStreaming = useItineraryStore((s) => s.isStreaming)

  if (isStreaming) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-gray-500 animate-pulse">Generating your itinerary…</p>
      </div>
    )
  }

  if (!itinerary) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-gray-400">No itinerary loaded. <a href="/" className="text-blue-600 underline">Start over</a></p>
      </div>
    )
  }

  return (
    <main className="max-w-3xl mx-auto p-6">
      <h1 className="text-2xl font-bold mb-1">{itinerary.destination}</h1>
      <p className="text-gray-500 mb-6">{itinerary.summary}</p>

      {itinerary.days.map((day) => (
        <section key={day.dayNumber} className="mb-8">
          <h2 className="text-lg font-semibold mb-3">
            Day {day.dayNumber} — {day.theme}
          </h2>
          <div className="space-y-3">
            {day.activities.map((activity) => (
              <div key={activity.id} className="rounded-xl border p-4">
                <div className="flex justify-between items-start">
                  <span className="font-medium">{activity.name}</span>
                  <span className="text-sm text-gray-500">${activity.estimatedCost}</span>
                </div>
                <p className="text-sm text-gray-500 mt-1">
                  {activity.startTime} – {activity.endTime} · {activity.category}
                </p>
                <p className="text-sm text-gray-600 mt-1 italic">{activity.whyRecommended}</p>
              </div>
            ))}
          </div>
        </section>
      ))}
    </main>
  )
}
