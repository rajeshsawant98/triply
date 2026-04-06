import { View, Text, ScrollView, StyleSheet } from "react-native"
import { useLocalSearchParams } from "expo-router"

export default function ItineraryScreen() {
  const { id } = useLocalSearchParams<{ id: string }>()

  // TODO: load itinerary from store or tripApi.getTrip(id)
  // TODO: swipeable day tabs, activity cards, wallet tab

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.placeholder}>Loading itinerary {id}…</Text>
      {/* TODO: ItineraryDayTabs, ActivityCard list, MapView toggle, WalletTab */}
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20 },
  placeholder: { color: "#9ca3af", marginTop: 40, textAlign: "center" },
})
