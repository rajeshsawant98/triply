export interface ScanUpload {
  id: string
  tripId: string
  fileType: "image" | "pdf"
  mimeType: string
  originalFileName: string
  uploadedAt: string
  result?: ScanResult
}

export interface ReceiptItem {
  name: string
  amount: number
  currency: string
}

export interface UnknownCharge {
  name: string
  amount: number
  explanation: string
}

export interface ScanFlag {
  description: string
  severity: "info" | "warning" | "error"
}

export interface ReceiptResult {
  items: ReceiptItem[]
  unknownCharges: UnknownCharge[]
  flags: ScanFlag[]
  total: number
  currency: string
  suggestedExpense?: {
    amount: number
    currency: string
    category: string
  }
}

export type DietaryStatus = "safe" | "check" | "avoid"

export interface MenuDish {
  originalName: string
  translatedName: string
  description: string
  price?: number
  dietaryStatus: DietaryStatus
  dietaryNote?: string
}

export interface MenuSection {
  name: string
  dishes: MenuDish[]
}

export interface MenuResult {
  detectedLanguage: string
  sections: MenuSection[]
}

export interface ScanResult {
  type: "receipt" | "menu" | "both"
  receipt?: ReceiptResult
  menu?: MenuResult
}
