import { Routes, Route } from "react-router-dom"
import Home from "./pages/Home"
import Generating from "./pages/Generating"
import ItineraryPage from "./pages/ItineraryPage"
import MyTrips from "./pages/MyTrips"
import Preferences from "./pages/Preferences"
import WalletPage from "./pages/WalletPage"

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/generating" element={<Generating />} />
      <Route path="/itinerary/:tripId" element={<ItineraryPage />} />
      <Route path="/itinerary/:tripId/wallet" element={<WalletPage />} />
      <Route path="/trips" element={<MyTrips />} />
      <Route path="/preferences" element={<Preferences />} />
    </Routes>
  )
}
