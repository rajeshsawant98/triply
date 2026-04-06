export interface POI {
  id: string
  placeId: string
  name: string
  category: string
  subcategories: string[]
  address: string
  lat: number
  lng: number
  rating?: number
  priceLevel?: number
  openingHours?: object
  googleMapsUrl?: string
  photoReference?: string
}
