import { create } from "zustand"
import type { ChatTurn } from "triply-shared"

interface ChatStore {
  history: ChatTurn[]
  addTurn: (turn: ChatTurn) => void
  reset: () => void
}

export const useChatStore = create<ChatStore>((set) => ({
  history: [],
  addTurn: (turn) => set((state) => ({ history: [...state.history, turn] })),
  reset: () => set({ history: [] }),
}))
