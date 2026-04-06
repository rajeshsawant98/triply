import { Routes, Route } from "react-router-dom"
import Home from "./pages/Home"
import ItineraryPage from "./pages/ItineraryPage"
import MyTrips from "./pages/MyTrips"

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/itinerary/:tripId" element={<ItineraryPage />} />
      <Route path="/trips" element={<MyTrips />} />
    </Routes>
  )
}
