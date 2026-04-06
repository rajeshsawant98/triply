import { useState } from "react"
import { usePreferencesStore } from "../stores/preferencesStore"
import { NavBar } from "../components/ui/NavBar"
import { Button } from "../components/ui/Button"
import { Chip } from "../components/ui/Chip"

const TRAVEL_STYLES = ["Adventure", "Relaxed", "Cultural", "Foodie", "Budget"]
const DIETARY = ["Vegetarian", "Vegan", "Halal", "Gluten-free", "None"]
const CURRENCIES = ["USD", "EUR", "GBP", "JPY", "AUD", "CAD", "INR", "SGD"]
const ACCESSIBILITY = [
  "Wheelchair accessible",
  "Avoid long walks",
  "No stairs",
  "Hearing assistance",
]

function SectionHeader({ title }: { title: string }) {
  return (
    <h2 className="text-xs font-semibold tracking-widest uppercase text-terracotta mb-4">
      {title}
    </h2>
  )
}

export default function Preferences() {
  const { preferences, setPreferences } = usePreferencesStore()

  const [interests, setInterests] = useState<string[]>(preferences.interests)
  const [dietary, setDietary] = useState<string[]>(preferences.dietaryPreferences)
  const [pace, setPace] = useState(preferences.travelPace)
  const [group, setGroup] = useState(preferences.groupType)
  const [budget, setBudget] = useState(preferences.budgetSensitivity)
  const [currency, setCurrency] = useState("USD")
  const [accessibility, setAccessibility] = useState<string[]>([])
  const [saved, setSaved] = useState(false)

  function toggleItem<T extends string>(list: T[], item: T, setList: (v: T[]) => void) {
    setList(list.includes(item) ? list.filter((i) => i !== item) : [...list, item])
    setSaved(false)
  }

  function handleSave() {
    setPreferences({
      interests,
      dietaryPreferences: dietary,
      travelPace: pace,
      groupType: group,
      budgetSensitivity: budget,
    })
    setSaved(true)
    setTimeout(() => setSaved(false), 2500)
  }

  return (
    <div className="min-h-screen bg-sand dark:bg-obsidian flex flex-col">
      <NavBar />

      <main className="flex-1 max-w-2xl mx-auto w-full px-4 py-10 lg:px-0">
        <h1 className="font-serif text-3xl font-bold text-clay dark:text-sand mb-10">
          Your Preferences
        </h1>

        <div className="space-y-10">
          {/* Travel Style */}
          <section>
            <SectionHeader title="Travel Style" />
            <div className="flex flex-wrap gap-2">
              {TRAVEL_STYLES.map((s) => (
                <Chip
                  key={s}
                  selected={interests.includes(s)}
                  onClick={() => toggleItem(interests, s, setInterests)}
                >
                  {s}
                </Chip>
              ))}
            </div>
          </section>

          {/* Travel Pace */}
          <section>
            <SectionHeader title="Travel Pace" />
            <div className="flex flex-wrap gap-2">
              {(["relaxed", "balanced", "packed"] as const).map((p) => (
                <Chip
                  key={p}
                  selected={pace === p}
                  onClick={() => { setPace(p); setSaved(false) }}
                  className="capitalize"
                >
                  {p}
                </Chip>
              ))}
            </div>
          </section>

          {/* Group Type */}
          <section>
            <SectionHeader title="Travelling As" />
            <div className="flex flex-wrap gap-2">
              {(["solo", "couple", "friends", "family"] as const).map((g) => (
                <Chip
                  key={g}
                  selected={group === g}
                  onClick={() => { setGroup(g); setSaved(false) }}
                  className="capitalize"
                >
                  {g}
                </Chip>
              ))}
            </div>
          </section>

          {/* Budget Sensitivity */}
          <section>
            <SectionHeader title="Budget Sensitivity" />
            <div className="flex flex-wrap gap-2">
              {(["budget", "moderate", "premium"] as const).map((b) => (
                <Chip
                  key={b}
                  selected={budget === b}
                  onClick={() => { setBudget(b); setSaved(false) }}
                  className="capitalize"
                >
                  {b}
                </Chip>
              ))}
            </div>
          </section>

          {/* Default Currency */}
          <section>
            <SectionHeader title="Default Currency" />
            <select
              value={currency}
              onChange={(e) => { setCurrency(e.target.value); setSaved(false) }}
              className="
                rounded-btn border border-linen bg-white px-4 py-2.5 text-sm text-clay
                focus:outline-none focus:ring-2 focus:ring-terracotta
                dark:bg-ash dark:border-slate dark:text-sand
              "
            >
              {CURRENCIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </section>

          {/* Dietary */}
          <section>
            <SectionHeader title="Dietary Restrictions" />
            <div className="flex flex-wrap gap-2">
              {DIETARY.map((d) => (
                <Chip
                  key={d}
                  selected={dietary.includes(d)}
                  onClick={() => toggleItem(dietary, d, setDietary)}
                >
                  {d}
                </Chip>
              ))}
            </div>
          </section>

          {/* Accessibility */}
          <section>
            <SectionHeader title="Accessibility Needs" />
            <div className="space-y-3">
              {ACCESSIBILITY.map((a) => (
                <label key={a} className="flex items-center gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={accessibility.includes(a)}
                    onChange={() => toggleItem(accessibility, a, setAccessibility)}
                    className="w-4 h-4 rounded accent-terracotta cursor-pointer"
                  />
                  <span className="text-sm text-clay dark:text-sand">{a}</span>
                </label>
              ))}
            </div>
          </section>

          {/* Save */}
          <div className="flex items-center gap-4 pt-2 pb-10">
            <Button onClick={handleSave} size="lg">
              Save preferences
            </Button>
            {saved && (
              <span className="text-sm text-sage font-medium animate-pulse">
                ✓ Saved
              </span>
            )}
          </div>
        </div>
      </main>
    </div>
  )
}
