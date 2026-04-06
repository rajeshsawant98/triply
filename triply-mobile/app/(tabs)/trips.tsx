import { View, Text, FlatList, TouchableOpacity, StyleSheet } from "react-native"
import { useQuery } from "@tanstack/react-query"
import { router } from "expo-router"
import { getTrips } from "triply-shared/api/tripApi"

export default function TripsScreen() {
  const { data: trips = [], isLoading, isError } = useQuery({
    queryKey: ["trips"],
    queryFn: getTrips,
  })

  if (isLoading) return <View style={styles.center}><Text>Loading…</Text></View>
  if (isError) return <View style={styles.center}><Text style={{ color: "red" }}>Failed to load trips.</Text></View>

  return (
    <View style={styles.container}>
      <Text style={styles.heading}>My Trips</Text>
      <FlatList
        data={trips}
        keyExtractor={(t) => t.id}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.card}
            onPress={() => router.push(`/itinerary/${item.id}`)}
          >
            <Text style={styles.destination}>{item.destination}</Text>
            <Text style={styles.meta}>{item.numDays} days · ${item.totalEstimatedCost.toLocaleString()}</Text>
            <Text style={styles.status}>{item.status}</Text>
          </TouchableOpacity>
        )}
        ListEmptyComponent={<Text style={styles.empty}>No trips yet.</Text>}
      />
    </View>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, paddingTop: 60 },
  center: { flex: 1, alignItems: "center", justifyContent: "center" },
  heading: { fontSize: 24, fontWeight: "bold", marginBottom: 16 },
  card: { borderWidth: 1, borderColor: "#e5e7eb", borderRadius: 12, padding: 16, marginBottom: 10 },
  destination: { fontSize: 16, fontWeight: "600" },
  meta: { color: "#6b7280", marginTop: 4, fontSize: 13 },
  status: { color: "#9ca3af", marginTop: 4, fontSize: 12, textTransform: "capitalize" },
  empty: { color: "#9ca3af", textAlign: "center", marginTop: 40 },
})
