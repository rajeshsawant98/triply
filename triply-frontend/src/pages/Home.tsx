import { useState } from "react"
import { useNavigate } from "react-router-dom"
import { EXAMPLE_PROMPTS } from "triply-shared"
import { NavBar } from "../components/ui/NavBar"
import { Button } from "../components/ui/Button"
import { Chip } from "../components/ui/Chip"

export default function Home() {
  const [prompt, setPrompt] = useState("")
  const navigate = useNavigate()

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!prompt.trim()) return
    navigate("/generating", { state: { prompt } })
  }

  return (
    <div className="min-h-screen bg-sand dark:bg-obsidian flex flex-col">
      <NavBar />

      <main className="flex-1 flex flex-col items-center justify-center px-4 py-16">
        {/* Hero */}
        <div className="text-center mb-10 max-w-xl">
          <h1 className="font-serif text-5xl md:text-6xl font-bold text-clay dark:text-sand mb-4 leading-tight">
            <span className="text-terracotta">T</span>riply
          </h1>
          <p className="text-stone dark:text-pebble text-lg">
            Describe your journey. Your personal concierge builds a day-by-day itinerary in seconds.
          </p>
        </div>

        {/* Prompt form */}
        <form onSubmit={handleSubmit} className="w-full max-w-2xl">
          <div className="relative">
            <textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="5 days in Tokyo, budget $2000, love food and temples…"
              rows={3}
              className="
                w-full rounded-card border border-linen bg-white px-5 py-4 text-base text-clay placeholder-stone resize-none
                focus:outline-none focus:ring-2 focus:ring-terracotta focus:border-transparent
                dark:bg-ash dark:border-slate dark:text-sand dark:placeholder-pebble
                transition-shadow duration-150
              "
              onKeyDown={(e) => {
                if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) handleSubmit(e)
              }}
            />
          </div>
          <Button
            type="submit"
            size="lg"
            className="mt-3 w-full rounded-card"
            disabled={!prompt.trim()}
          >
            Build my journey →
          </Button>
        </form>

        {/* Example prompts */}
        <div className="mt-6 flex flex-wrap gap-2 justify-center max-w-2xl">
          {EXAMPLE_PROMPTS.map((p) => (
            <Chip
              key={p}
              selected={prompt === p}
              onClick={() => setPrompt(p)}
              type="button"
            >
              {p}
            </Chip>
          ))}
        </div>

        <p className="mt-8 text-xs text-stone/60 dark:text-pebble/50 tracking-wide uppercase">
          Powered by AI · No account needed
        </p>
      </main>
    </div>
  )
}
