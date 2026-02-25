export interface TripData {
  to: string
  purpose: string
  starting_mileage: number
  ending_mileage: number
  from_location?: string
  vehicle?: string
  cost_per_km?: number
  date?: string
  is_test?: boolean
}

export interface TripResponse {
  success: boolean
  message: string
  distance_km: number | null
}
