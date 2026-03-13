export interface ExpenseCode {
  code: string
  label: string
}

export interface OCRResult {
  supplier: string | null
  date: string | null
  amount: number | null
  description: string | null
  invoice_number: string | null
  line_items: { item: string; amount: number }[] | null
  confidence: number | null
  receipt_path: string | null
}

export interface ExpenseData {
  date: string
  invoice: string
  code: string
  supplier: string
  description: string
  amount: number
  payment_method: string
  customer: string
  receipt_path?: string
  receipt_data_json?: string
  is_test?: boolean
}

export interface ExpenseResponse {
  success: boolean
  message: string
  expense_id?: string
}

export type PaymentMethod = 'cheque' | 'banking_fee' | 'transfer' | 'card'
