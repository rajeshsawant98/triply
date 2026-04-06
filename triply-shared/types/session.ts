export interface ChatTurn {
  role: "user" | "assistant"
  content: string
  timestamp: string
}

export interface PlanningSession {
  id: string
  tripId?: string
  turns: ChatTurn[]
  createdAt: string
  updatedAt: string
}
