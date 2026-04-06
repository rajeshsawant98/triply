from datetime import datetime
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field
from pydantic.alias_generators import to_camel


class TripRequestSchema(BaseModel):
    destination: str = ""
    num_days: int = Field(default=5, ge=1, le=30)
    budget: float | None = None
    budget_label: str | None = None
    season: str | None = None
    start_date: str | None = None
    interests: list[str] = []
    must_visit: list[str] = []
    exclusions: list[str] = []
    transport_mode: str | None = None
    hotel_area: str | None = None
    dietary_preferences: list[str] = []
    travel_pace: str | None = None
    group_type: str | None = None
    raw_prompt: str


class ActivitySchema(BaseModel):
    id: str
    place_id: str | None = None
    name: str
    category: str
    start_time: str
    end_time: str
    duration_minutes: int
    estimated_cost: float
    address: str
    lat: float
    lng: float
    why_recommended: str
    google_maps_url: str | None = None


class ItineraryDaySchema(BaseModel):
    day_number: int
    date: str | None = None
    theme: str
    activities: list[ActivitySchema]
    total_cost: float
    total_distance_km: float
    notes: str | None = None


class ItinerarySchema(BaseModel):
    id: str
    destination: str
    num_days: int
    days: list[ItineraryDaySchema]
    total_estimated_cost: float
    summary: str
    generated_at: str
    version: int


class PlanRequestSchema(BaseModel):
    request: TripRequestSchema
    preferences: dict | None = None


class RefineRequestSchema(BaseModel):
    trip_id: str
    session_id: str
    history: list[dict]
    current_itinerary: dict
    user_message: str


class TripResponseSchema(BaseModel):
    model_config = ConfigDict(
        from_attributes=True,
        alias_generator=to_camel,
        populate_by_name=True,
    )

    id: UUID
    destination: str
    num_days: int
    total_estimated_cost: float
    status: str
    itinerary_id: UUID | None
    created_at: datetime
    updated_at: datetime


class ItineraryResponseSchema(BaseModel):
    model_config = ConfigDict(
        from_attributes=True,
        alias_generator=to_camel,
        populate_by_name=True,
    )

    id: UUID
    trip_id: UUID
    days: list
    summary: str
    version: int
    generated_at: datetime


class GetTripResponseSchema(BaseModel):
    trip: TripResponseSchema
    itinerary: ItineraryResponseSchema | None
