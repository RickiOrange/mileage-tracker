import { TripData, TripResponse } from '../types/trip'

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

export const api = {
  submitTrip: (data: TripData) =>
    fetchJson<TripResponse>('/trips', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
}
