import { create } from "zustand"
import type { BudgetSummary, WalletChatTurn } from "triply-shared"

interface WalletStore {
  summary: BudgetSummary | null
  chatHistory: WalletChatTurn[]
  setSummary: (summary: BudgetSummary) => void
  addChatTurn: (turn: WalletChatTurn) => void
  reset: () => void
}

export const useWalletStore = create<WalletStore>((set) => ({
  summary: null,
  chatHistory: [],
  setSummary: (summary) => set({ summary }),
  addChatTurn: (turn) => set((state) => ({ chatHistory: [...state.chatHistory, turn] })),
  reset: () => set({ summary: null, chatHistory: [] }),
}))
