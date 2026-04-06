export type ExpenseCategory =
  | "food"
  | "transport"
  | "accommodation"
  | "activities"
  | "shopping"
  | "other"

export interface BudgetAllocations {
  food: number
  transport: number
  accommodation: number
  activities: number
  shopping: number
  buffer: number
}

export interface TripBudget {
  id: string
  tripId: string
  totalBudget: number
  currency: string
  allocations: BudgetAllocations
  totalSpent: number
  createdAt: string
  updatedAt: string
}

export interface Expense {
  id: string
  tripId: string
  amount: number
  currency: string
  category: ExpenseCategory
  description: string
  activityId?: string
  plannedAmount?: number
  flagged: boolean
  flagReason?: string
  loggedAt: string
}

export interface ToolCall {
  name: string
  arguments: Record<string, unknown>
  result?: unknown
}

export interface WalletChatTurn {
  role: "user" | "assistant"
  content: string
  toolCalls?: ToolCall[]
  timestamp: string
}

export interface BudgetSummary {
  totalBudget: number
  totalSpent: number
  remaining: number
  currency: string
  daysRemaining?: number
  categoryBreakdown: {
    category: ExpenseCategory | "buffer"
    allocated: number
    spent: number
    remaining: number
  }[]
}
