export default function Generating() {
  return (
    <div className="min-h-screen bg-sand dark:bg-obsidian flex flex-col items-center justify-center px-4">
      {/* Animated wordmark */}
      <div className="mb-8 flex items-center justify-center w-20 h-20 rounded-full border-2 border-terracotta/30 animate-pulse">
        <span className="font-serif text-4xl font-bold text-terracotta">T</span>
      </div>

      <h2 className="font-serif text-2xl font-semibold text-clay dark:text-sand mb-2 text-center">
        Curating your journey…
      </h2>
      <p className="text-stone dark:text-pebble text-sm text-center max-w-sm mb-12">
        Finding the best places and building your personalised day-by-day itinerary
      </p>

      {/* Skeleton cards */}
      <div className="w-full max-w-2xl space-y-4">
        {[1, 2, 3].map((i) => (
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
        ))}
      </div>
    </div>
  )
}
