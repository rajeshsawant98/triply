import axios from "axios"
import type { Trip, Itinerary } from "../types"

const BASE_URL = (typeof process !== "undefined" && process.env?.TRIPLY_API_URL) || "http://localhost:8000"

const client = axios.create({ baseURL: BASE_URL })

export interface CreateTripPayload {
  destination: string
  numDays: number
  totalEstimatedCost: number
  itinerary: Itinerary
}

export async function createTrip(payload: CreateTripPayload): Promise<Trip> {
  const response = await client.post<Trip>("/trips", payload)
  return response.data
}

export async function getTrips(): Promise<Trip[]> {
  const response = await client.get<Trip[]>("/trips")
  return response.data
}

export interface SavedItinerary {
  id: string
  tripId: string
  days: Itinerary["days"]
  summary: string
  version: number
  generatedAt: string
}

export interface GetTripResult {
  trip: Trip
  itinerary: SavedItinerary | null
}

export async function getTrip(tripId: string): Promise<GetTripResult> {
  const response = await client.get<GetTripResult>(`/trips/${tripId}`)
  return response.data
}

export async function deleteTrip(tripId: string): Promise<void> {
  await client.delete(`/trips/${tripId}`)
}

export async function activateTrip(tripId: string): Promise<Trip> {
  const response = await client.post<Trip>(`/trips/${tripId}/activate`)
  return response.data
}
