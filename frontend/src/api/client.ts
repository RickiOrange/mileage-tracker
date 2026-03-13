import { TripData, TripResponse } from '../types/trip'
import { ExpenseData, ExpenseResponse, OCRResult, ExpenseCode } from '../types/expense'

const BASE_URL = '/api'

class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message)
  }
}

async function fetchJson<T>(url: string, options: RequestInit = {}): Promise<T> {
  const response = await fetch(`${BASE_URL}${url}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
  })

  if (!response.ok) {
    const body = await response.json().catch(() => ({ detail: 'Request failed' }))
    throw new ApiError(response.status, body.detail || 'Request failed')
  }

  return response.json()
}

async function fetchMultipart<T>(url: string, formData: FormData): Promise<T> {
  const response = await fetch(`${BASE_URL}${url}`, {
    method: 'POST',
    body: formData,
  })

  if (!response.ok) {
    const body = await response.json().catch(() => ({ detail: 'Request failed' }))
    throw new ApiError(response.status, body.detail || 'Request failed')
  }

  return response.json()
}

export const api = {
  submitTrip: (data: TripData) =>
    fetchJson<TripResponse>('/trips', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  scanReceipt: (file: File) => {
    const formData = new FormData()
    formData.append('file', file)
    return fetchMultipart<OCRResult>('/expenses/scan-receipt', formData)
  },

  submitExpense: (data: ExpenseData) =>
    fetchJson<ExpenseResponse>('/expenses', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  getExpenseCodes: () =>
    fetchJson<{ codes: ExpenseCode[] }>('/expenses/codes'),

  getCustomers: () =>
    fetchJson<{ customers: string[] }>('/invoices/customers'),

  getInvoiceUrl: (customer: string, startDate?: string, endDate?: string) => {
    const params = new URLSearchParams({ customer })
    if (startDate) params.set('start_date', startDate)
    if (endDate) params.set('end_date', endDate)
    return `${BASE_URL}/invoices/generate?${params.toString()}`
  },

  getExcelExportUrl: (startDate?: string, endDate?: string) => {
    const params = new URLSearchParams()
    if (startDate) params.set('start_date', startDate)
    if (endDate) params.set('end_date', endDate)
    return `${BASE_URL}/invoices/export-excel?${params.toString()}`
  },
}
