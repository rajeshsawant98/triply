import axios from "axios"
import type {
  Expense,
  ExpenseCategory,
  BudgetSummary,
  WalletChatTurn,
  ScanUpload,
} from "../types"

const BASE_URL = (typeof process !== "undefined" && process.env?.TRIPLY_API_URL) || "http://localhost:8000"

const client = axios.create({ baseURL: BASE_URL })

export interface LogExpensePayload {
  amount: number
  currency: string
  category: ExpenseCategory
  description: string
  activityId?: string
  plannedAmount?: number
}

export async function logExpense(
  tripId: string,
  payload: LogExpensePayload
): Promise<Expense> {
  const response = await client.post<Expense>(`/wallet/${tripId}/expenses`, payload)
  return response.data
}

export async function getBudgetSummary(tripId: string): Promise<BudgetSummary> {
  const response = await client.get<BudgetSummary>(`/wallet/${tripId}/summary`)
  return response.data
}

export interface WalletMessagePayload {
  message: string
  history: WalletChatTurn[]
}

export interface WalletMessageResult {
  turn: WalletChatTurn
  updatedSummary?: BudgetSummary
}

export async function sendWalletMessage(
  tripId: string,
  payload: WalletMessagePayload
): Promise<WalletMessageResult> {
  const response = await client.post<WalletMessageResult>(
    `/wallet/${tripId}/chat`,
    payload
  )
  return response.data
}

export async function uploadScan(
  tripId: string,
  file: File
): Promise<ScanUpload> {
  const formData = new FormData()
  formData.append("file", file)

  const response = await client.post<ScanUpload>(
    `/wallet/${tripId}/scan`,
    formData,
    { headers: { "Content-Type": "multipart/form-data" } }
  )
  return response.data
}
