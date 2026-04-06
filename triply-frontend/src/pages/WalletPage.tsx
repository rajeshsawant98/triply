import { useState } from "react"
import { useParams, Link } from "react-router-dom"
import { useQuery } from "@tanstack/react-query"
import { getBudgetSummary } from "triply-shared/api/walletApi"
import { useWalletStore } from "../stores/walletStore"
import { NavBar } from "../components/ui/NavBar"
import { Button } from "../components/ui/Button"
import { Card } from "../components/ui/Card"
import type { ExpenseCategory, BudgetSummary } from "triply-shared"

const CATEGORY_LABELS: Record<string, string> = {
  food: "Food",
  transport: "Transport",
  accommodation: "Accommodation",
  activities: "Activities",
  shopping: "Shopping",
  buffer: "Buffer",
  other: "Other",
}

const CATEGORY_COLORS: Record<string, string> = {
  food: "bg-amber",
  transport: "bg-stone",
  accommodation: "bg-[#5B8A8A]",
  activities: "bg-[#9B7FBD]",
  shopping: "bg-terracotta/70",
  buffer: "bg-sage",
  other: "bg-pebble",
}

function ProgressBar({ spent, allocated }: { spent: number; allocated: number }) {
  const pct = allocated > 0 ? Math.min((spent / allocated) * 100, 100) : 0
  const isOver = spent > allocated
  return (
    <div className="h-1.5 rounded-full bg-linen dark:bg-slate overflow-hidden">
      <div
        className={`h-full rounded-full transition-all duration-500 ${isOver ? "bg-red-400" : "bg-terracotta"}`}
        style={{ width: `${pct}%` }}
      />
    </div>
  )
}

function BudgetSummaryCard({ summary }: { summary: BudgetSummary }) {
  const spentPct = Math.min((summary.totalSpent / summary.totalBudget) * 100, 100)
  const isOver = summary.totalSpent > summary.totalBudget

  return (
    <Card className="p-6 mb-6">
      <h2 className="font-serif text-xl font-semibold text-clay dark:text-sand mb-5">
        Budget Overview
      </h2>
      <div className="grid grid-cols-3 gap-4 mb-5">
        <div>
          <p className="text-xs text-stone dark:text-pebble uppercase tracking-wide mb-1">Total Budget</p>
          <p className="font-semibold text-clay dark:text-sand">
            {summary.currency} {summary.totalBudget.toLocaleString()}
          </p>
        </div>
        <div>
          <p className="text-xs text-stone dark:text-pebble uppercase tracking-wide mb-1">Spent</p>
          <p className={`font-semibold ${isOver ? "text-red-500" : "text-terracotta"}`}>
            {summary.currency} {summary.totalSpent.toLocaleString()}
          </p>
        </div>
        <div>
          <p className="text-xs text-stone dark:text-pebble uppercase tracking-wide mb-1">Remaining</p>
          <p className={`font-semibold ${isOver ? "text-red-500" : "text-sage"}`}>
            {summary.currency} {summary.remaining.toLocaleString()}
          </p>
        </div>
      </div>
      {/* Main progress bar */}
      <div className="h-2.5 rounded-full bg-linen dark:bg-slate overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-500 ${isOver ? "bg-red-400" : "bg-terracotta"}`}
          style={{ width: `${spentPct}%` }}
        />
      </div>
      <p className="text-xs text-stone dark:text-pebble mt-2 text-right">
        {spentPct.toFixed(0)}% of budget used
        {summary.daysRemaining != null && ` · ${summary.daysRemaining} days remaining`}
      </p>
    </Card>
  )
}

function CategoryBreakdown({ summary }: { summary: BudgetSummary }) {
  return (
    <Card className="p-6 mb-6">
      <h2 className="font-serif text-xl font-semibold text-clay dark:text-sand mb-5">
        By Category
      </h2>
      <div className="space-y-4">
        {summary.categoryBreakdown.map((row) => (
          <div key={row.category}>
            <div className="flex justify-between items-center mb-1.5">
              <div className="flex items-center gap-2">
                <span className={`w-2.5 h-2.5 rounded-full ${CATEGORY_COLORS[row.category] ?? "bg-pebble"}`} />
                <span className="text-sm font-medium text-clay dark:text-sand">
                  {CATEGORY_LABELS[row.category] ?? row.category}
                </span>
              </div>
              <span className="text-sm text-stone dark:text-pebble">
                {summary.currency} {row.spent.toLocaleString()}
                <span className="text-xs ml-1 opacity-60">/ {row.allocated.toLocaleString()}</span>
              </span>
            </div>
            <ProgressBar spent={row.spent} allocated={row.allocated} />
          </div>
        ))}
      </div>
    </Card>
  )
}

function LogExpenseForm({ tripId, onClose }: { tripId: string; onClose: () => void }) {
  const [amount, setAmount] = useState("")
  const [category, setCategory] = useState<ExpenseCategory>("food")
  const [note, setNote] = useState("")

  const inputClass = `
    w-full rounded-btn border border-linen bg-sand px-4 py-2.5 text-sm text-clay placeholder-stone
    focus:outline-none focus:ring-2 focus:ring-terracotta
    dark:bg-obsidian dark:border-slate dark:text-sand dark:placeholder-pebble
  `

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    // TODO: wire to logExpense API
    onClose()
  }

  return (
    <Card className="p-5 mb-6 border-terracotta/30">
      <h3 className="font-serif text-base font-semibold text-clay dark:text-sand mb-4">Log an Expense</h3>
      <form onSubmit={handleSubmit} className="space-y-3">
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-xs text-stone dark:text-pebble mb-1 block uppercase tracking-wide">Amount</label>
            <input
              type="number"
              placeholder="0.00"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className={inputClass}
              min="0"
              step="0.01"
              required
            />
          </div>
          <div>
            <label className="text-xs text-stone dark:text-pebble mb-1 block uppercase tracking-wide">Category</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as ExpenseCategory)}
              className={inputClass}
            >
              {Object.entries(CATEGORY_LABELS).filter(([k]) => k !== "buffer").map(([k, v]) => (
                <option key={k} value={k}>{v}</option>
              ))}
            </select>
          </div>
        </div>
        <div>
          <label className="text-xs text-stone dark:text-pebble mb-1 block uppercase tracking-wide">Note</label>
          <input
            type="text"
            placeholder="e.g. Dinner at Sukiyabashi Jiro"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            className={inputClass}
          />
        </div>
        <div className="flex gap-2 pt-1">
          <Button type="submit" size="sm" disabled={!amount}>Save expense</Button>
          <Button type="button" variant="ghost" size="sm" onClick={onClose}>Cancel</Button>
        </div>
      </form>
    </Card>
  )
}

function WalletChat({ tripId }: { tripId: string }) {
  const [message, setMessage] = useState("")
  const chatHistory = useWalletStore((s) => s.chatHistory)

  function handleSend(e: React.FormEvent) {
    e.preventDefault()
    // TODO: wire to sendWalletMessage API
    setMessage("")
  }

  return (
    <Card className="p-5">
      <h2 className="font-serif text-xl font-semibold text-clay dark:text-sand mb-1">
        Wallet Concierge
      </h2>
      <p className="text-xs text-stone dark:text-pebble mb-4">
        Tell me what you spent and I'll log it for you.
      </p>

      {/* Chat history */}
      <div className="space-y-3 mb-4 max-h-60 overflow-y-auto">
        {chatHistory.length === 0 ? (
          <p className="text-sm text-stone dark:text-pebble italic">
            Try: "Spent ¥2400 on ramen" or "How's my food budget?"
          </p>
        ) : (
          chatHistory.map((turn, i) => (
            <div
              key={i}
              className={`flex ${turn.role === "user" ? "justify-end" : "justify-start"}`}
            >
              <div className={`
                max-w-xs rounded-card px-4 py-2.5 text-sm
                ${turn.role === "user"
                  ? "bg-terracotta text-white"
                  : "bg-linen dark:bg-ash text-clay dark:text-sand"
                }
              `}>
                {turn.content}
              </div>
            </div>
          ))
        )}
      </div>

      {/* Input */}
      <form onSubmit={handleSend} className="flex gap-2">
        <input
          type="text"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="e.g. Spent ¥2400 on ramen"
          className="
            flex-1 rounded-btn border border-linen bg-sand px-4 py-2.5 text-sm text-clay placeholder-stone
            focus:outline-none focus:ring-2 focus:ring-terracotta
            dark:bg-obsidian dark:border-slate dark:text-sand dark:placeholder-pebble
          "
        />
        <Button type="submit" size="sm" disabled={!message.trim()}>Send</Button>
      </form>
    </Card>
  )
}

export default function WalletPage() {
  const { tripId } = useParams<{ tripId: string }>()
  const [showLogForm, setShowLogForm] = useState(false)

  const { data: summary, isLoading, isError } = useQuery({
    queryKey: ["wallet-summary", tripId],
    queryFn: () => getBudgetSummary(tripId!),
    enabled: !!tripId,
  })

  const mockSummary: BudgetSummary = {
    totalBudget: 2000,
    totalSpent: 840,
    remaining: 1160,
    currency: "USD",
    daysRemaining: 3,
    categoryBreakdown: [
      { category: "food", allocated: 600, spent: 320, remaining: 280 },
      { category: "transport", allocated: 300, spent: 180, remaining: 120 },
      { category: "accommodation", allocated: 700, spent: 280, remaining: 420 },
      { category: "activities", allocated: 300, spent: 60, remaining: 240 },
      { category: "buffer", allocated: 100, spent: 0, remaining: 100 },
    ],
  }

  const displaySummary = summary ?? (isError ? mockSummary : null)

  return (
    <div className="min-h-screen bg-sand dark:bg-obsidian flex flex-col">
      <NavBar />

      <main className="flex-1 max-w-2xl mx-auto w-full px-4 py-10 lg:px-0">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="font-serif text-3xl font-bold text-clay dark:text-sand">
              Trip Wallet
            </h1>
            <Link
              to={`/itinerary/${tripId}`}
              className="text-sm text-terracotta hover:text-terracotta-hover mt-1 inline-block"
            >
              ← Back to itinerary
            </Link>
          </div>
          <div className="flex gap-2">
            <Button
              size="sm"
              variant="secondary"
              onClick={() => {}}
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4 mr-1.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
              Scan Receipt
            </Button>
            <Button size="sm" onClick={() => setShowLogForm((v) => !v)}>
              + Log Expense
            </Button>
          </div>
        </div>

        {isLoading && (
          <Card className="p-6 mb-6 animate-pulse">
            <div className="h-4 bg-linen dark:bg-slate rounded-full w-1/3 mb-4" />
            <div className="grid grid-cols-3 gap-4 mb-5">
              {[1, 2, 3].map((i) => <div key={i} className="h-8 bg-linen dark:bg-slate rounded-full" />)}
            </div>
            <div className="h-2.5 bg-linen dark:bg-slate rounded-full" />
          </Card>
        )}

        {showLogForm && tripId && (
          <LogExpenseForm tripId={tripId} onClose={() => setShowLogForm(false)} />
        )}

        {displaySummary && (
          <>
            <BudgetSummaryCard summary={displaySummary} />
            <CategoryBreakdown summary={displaySummary} />
          </>
        )}

        {tripId && <WalletChat tripId={tripId} />}
      </main>

      {/* Mobile FAB */}
      <button
        onClick={() => setShowLogForm((v) => !v)}
        className="lg:hidden fixed bottom-6 right-6 w-14 h-14 rounded-full bg-terracotta text-white shadow-warm-md flex items-center justify-center hover:bg-terracotta-hover transition-colors text-2xl font-light"
      >
        +
      </button>
    </div>
  )
}
