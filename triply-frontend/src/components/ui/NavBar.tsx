import { Link } from "react-router-dom"
import { useDarkMode } from "../../hooks/useDarkMode"

export function NavBar() {
  const { isDark, toggle } = useDarkMode()

  return (
    <nav className="sticky top-0 z-50 flex items-center justify-between px-6 py-4 border-b border-linen bg-sand/80 backdrop-blur-md dark:border-slate dark:bg-obsidian/80">
      <Link to="/" className="font-serif text-xl font-bold text-obsidian dark:text-sand">
        <span className="text-teal">T</span>riply
      </Link>

      <div className="flex items-center gap-6">
        <Link to="/trips" className="text-sm font-medium text-stone hover:text-obsidian dark:text-pebble dark:hover:text-sand transition-colors">
          My Journeys
        </Link>
        <Link to="/preferences" className="text-sm font-medium text-stone hover:text-obsidian dark:text-pebble dark:hover:text-sand transition-colors">
          Preferences
        </Link>
        <button
          onClick={toggle}
          aria-label="Toggle dark mode"
          className="w-9 h-9 flex items-center justify-center rounded-full text-stone hover:text-obsidian hover:bg-linen dark:text-pebble dark:hover:text-sand dark:hover:bg-ash transition-colors"
        >
          {isDark ? (
            <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364-6.364l-.707.707M6.343 17.657l-.707.707M17.657 17.657l-.707-.707M6.343 6.343l-.707-.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
            </svg>
          ) : (
            <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
            </svg>
          )}
        </button>
      </div>
    </nav>
  )
}
