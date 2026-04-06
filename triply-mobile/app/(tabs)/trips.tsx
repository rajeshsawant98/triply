import { useState } from "react"
import {
  View, Text, FlatList, TouchableOpacity,
  SafeAreaView, StatusBar, ScrollView, StyleSheet,
} from "react-native"
import { useQuery } from "@tanstack/react-query"
import { router } from "expo-router"
import { getTrips } from "triply-shared/api/tripApi"
import type { Trip, TripStatus } from "triply-shared"
import { colors, radius, shadow } from "../../theme"

const FILTERS: { label: string; value: TripStatus | "all" }[] = [
  { label: "All", value: "all" },
  { label: "Planned", value: "planning" },
  { label: "Active", value: "active" },
  { label: "Completed", value: "completed" },
]

const STATUS_CONFIG: Record<TripStatus, { label: string; color: string; bg: string }> = {
  planning: { label: "Planned", color: colors.terracotta, bg: colors.terracotta + "18" },
  active:   { label: "Active",  color: colors.sage,       bg: colors.sage + "18" },
  completed:{ label: "Completed", color: colors.stone,    bg: colors.stone + "18" },
}

const THUMBNAIL_COLORS = [
  colors.terracotta + "44",
  colors.sage + "44",
  colors.amber + "44",
  colors.stone + "33",
  colors.accommodation + "44",
]

function TripCard({ trip, index }: { trip: Trip; index: number }) {
  const bg = THUMBNAIL_COLORS[index % THUMBNAIL_COLORS.length]
  const status = STATUS_CONFIG[trip.status]
  return (
    <TouchableOpacity
      onPress={() => router.push(`/itinerary/${trip.id}`)}
      style={s.card}
      activeOpacity={0.8}
    >
      <View style={[s.thumbnail, { backgroundColor: bg }]}>
        <Text style={s.destination}>{trip.destination}</Text>
      </View>
      <View style={s.cardBody}>
        <Text style={s.meta}>{trip.numDays} days · ${trip.totalEstimatedCost.toLocaleString()}</Text>
        <View style={[s.badge, { backgroundColor: status.bg }]}>
          <Text style={[s.badgeText, { color: status.color }]}>{status.label}</Text>
        </View>
      </View>
    </TouchableOpacity>
  )
}

function EmptyState() {
  return (
    <View style={s.empty}>
      <View style={s.emptyIcon}>
        <Text style={{ fontSize: 28 }}>🗺️</Text>
      </View>
      <Text style={s.emptyTitle}>No journeys yet</Text>
      <Text style={s.emptySubtitle}>Your curated itineraries will appear here.</Text>
      <TouchableOpacity onPress={() => router.push("/")} style={s.emptyCta} activeOpacity={0.8}>
        <Text style={s.emptyCtaText}>Plan your first journey →</Text>
      </TouchableOpacity>
    </View>
  )
}

export default function TripsScreen() {
  const [filter, setFilter] = useState<TripStatus | "all">("all")
  const { data: trips = [], isLoading } = useQuery({ queryKey: ["trips"], queryFn: getTrips })
  const filtered = filter === "all" ? trips : trips.filter((t) => t.status === filter)

  return (
    <SafeAreaView style={s.root}>
      <StatusBar barStyle="dark-content" backgroundColor={colors.sand} />

      {/* Header */}
      <View style={s.header}>
        <Text style={s.heading}>My Journeys</Text>
        <TouchableOpacity onPress={() => router.push("/")} style={s.planBtn} activeOpacity={0.8}>
          <Text style={s.planBtnText}>+ Plan</Text>
        </TouchableOpacity>
      </View>

      {/* Filters */}
      <View style={s.filtersContainer}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={s.filtersRow}
        >
          {FILTERS.map(({ label, value }) => (
            <TouchableOpacity
              key={value}
              onPress={() => setFilter(value)}
              style={[s.filterChip, filter === value && s.filterChipActive]}
              activeOpacity={0.7}
            >
              <Text style={[s.filterChipText, filter === value && s.filterChipTextActive]}>
                {label}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {isLoading ? (
        <View style={{ paddingHorizontal: 24 }}>
          {[1, 2, 3].map((i) => (
            <View key={i} style={s.skeletonCard}>
              <View style={s.skeletonThumb} />
              <View style={{ padding: 14 }}>
                <View style={s.skeletonLine} />
              </View>
            </View>
          ))}
        </View>
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={(t) => t.id}
          renderItem={({ item, index }) => <TripCard trip={item} index={index} />}
          ListEmptyComponent={<EmptyState />}
          contentContainerStyle={{ paddingHorizontal: 24, paddingBottom: 24 }}
          showsVerticalScrollIndicator={false}
        />
      )}
    </SafeAreaView>
  )
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.sand },
  header: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 24, paddingTop: 16, paddingBottom: 4 },
  heading: { fontSize: 26, fontWeight: "700", color: colors.clay },
  planBtn: { backgroundColor: colors.terracotta, borderRadius: radius.btn, paddingHorizontal: 16, paddingVertical: 8 },
  planBtnText: { color: colors.white, fontSize: 13, fontWeight: "600" },
  filtersContainer: { height: 52 },
  filtersRow: { paddingHorizontal: 24, gap: 8, flexDirection: "row", alignItems: "center", height: 52 },
  filterChip: { borderRadius: radius.chip, paddingHorizontal: 18, paddingVertical: 8, backgroundColor: colors.white, borderWidth: 1, borderColor: colors.linen },
  filterChipActive: { backgroundColor: colors.terracotta, borderColor: colors.terracotta },
  filterChipText: { fontSize: 13, fontWeight: "500", color: colors.clay },
  filterChipTextActive: { color: colors.white },
  card: { backgroundColor: colors.white, borderRadius: radius.card, marginBottom: 16, borderWidth: 1, borderColor: colors.linen, overflow: "hidden", ...shadow.warm },
  thumbnail: { height: 110, justifyContent: "flex-end", padding: 14 },
  destination: { fontSize: 18, fontWeight: "600", color: colors.clay },
  cardBody: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 14, paddingVertical: 12 },
  meta: { fontSize: 13, color: colors.stone },
  badge: { borderRadius: radius.chip, paddingHorizontal: 10, paddingVertical: 3 },
  badgeText: { fontSize: 11, fontWeight: "600", textTransform: "uppercase", letterSpacing: 0.5 },
  skeletonCard: { backgroundColor: colors.white, borderRadius: radius.card, marginBottom: 16, borderWidth: 1, borderColor: colors.linen, overflow: "hidden" },
  skeletonThumb: { height: 110, backgroundColor: colors.linen },
  skeletonLine: { height: 12, backgroundColor: colors.linen, borderRadius: 6, width: "60%" },
  empty: { alignItems: "center", paddingTop: 80, paddingHorizontal: 24 },
  emptyIcon: { width: 64, height: 64, borderRadius: 32, backgroundColor: colors.linen, alignItems: "center", justifyContent: "center", marginBottom: 16 },
  emptyTitle: { fontSize: 18, fontWeight: "600", color: colors.clay, marginBottom: 8 },
  emptySubtitle: { fontSize: 14, color: colors.stone, textAlign: "center", marginBottom: 24 },
  emptyCta: { backgroundColor: colors.terracotta, borderRadius: radius.btn, paddingHorizontal: 24, paddingVertical: 12 },
  emptyCtaText: { color: colors.white, fontWeight: "600" },
})
