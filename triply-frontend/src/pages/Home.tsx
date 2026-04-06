import { useState } from "react"
import { useNavigate } from "react-router-dom"
import { EXAMPLE_PROMPTS } from "triply-shared"

export default function Home() {
  const [prompt, setPrompt] = useState("")
  const navigate = useNavigate()

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!prompt.trim()) return
    // TODO: call plannerApi.planTrip, store result, navigate to itinerary
    navigate("/itinerary/new", { state: { prompt } })
  }

  return (
    <main className="min-h-screen flex flex-col items-center justify-center p-8">
      <h1 className="text-4xl font-bold mb-2">Triply</h1>
      <p className="text-gray-500 mb-8">Describe your trip. Get a day-by-day plan in seconds.</p>

      <form onSubmit={handleSubmit} className="w-full max-w-2xl">
        <textarea
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="5 days in Tokyo, budget $2000, love food and temples…"
          rows={3}
          className="w-full rounded-xl border border-gray-300 p-4 text-base resize-none focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        <button
          type="submit"
          className="mt-3 w-full bg-blue-600 text-white rounded-xl py-3 font-semibold hover:bg-blue-700 transition"
        >
          Plan my trip →
        </button>
      </form>

      <div className="mt-6 flex flex-wrap gap-2 justify-center max-w-2xl">
        {EXAMPLE_PROMPTS.map((p) => (
          <button
            key={p}
            onClick={() => setPrompt(p)}
            className="text-sm bg-gray-100 hover:bg-gray-200 rounded-full px-4 py-2 transition"
          >
            {p}
          </button>
        ))}
      </div>
    </main>
  )
}
