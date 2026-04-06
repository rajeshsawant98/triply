import { useState } from "react"
import {
  View, Text, ScrollView, TouchableOpacity,
  SafeAreaView, StatusBar, Modal, TextInput, StyleSheet,
} from "react-native"
import { useLocalSearchParams, router } from "expo-router"
import { useItineraryStore } from "../../stores/itineraryStore"
import type { Activity } from "triply-shared"
import { colors, radius, shadow } from "../../theme"

const CATEGORY_COLORS: Record<string, string> = {
  food: colors.food,
  culture: colors.culture,
  transport: colors.transport,
  accommodation: colors.accommodation,
  leisure: colors.leisure,
}

function CategoryBadge({ category }: { category: string }) {
  const bg = CATEGORY_COLORS[category.toLowerCase()] ?? colors.pebble
  return (
    <View style={[s.categoryBadge, { backgroundColor: bg }]}>
      <Text style={s.categoryBadgeText}>{category}</Text>
    </View>
  )
}

function ActivityCard({ activity }: { activity: Activity }) {
  return (
    <View style={s.activityCard}>
      <View style={s.activityRow}>
        <Text style={s.activityName} numberOfLines={2}>{activity.name}</Text>
        <Text style={s.activityCost}>${activity.estimatedCost}</Text>
      </View>
      <View style={s.activityMeta}>
        <Text style={s.activityTime}>{activity.startTime} – {activity.endTime}</Text>
        <CategoryBadge category={activity.category} />
      </View>
      <Text style={s.activityWhy} numberOfLines={2}>{activity.whyRecommended}</Text>
    </View>
  )
}

function RefineSheet({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const [message, setMessage] = useState("")
  const quickActions = ["More budget-friendly", "Add a beach day", "Swap activities", "Kid-friendly"]

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet" onRequestClose={onClose}>
      <SafeAreaView style={s.sheetRoot}>
        <View style={s.sheetHeader}>
          <Text style={s.sheetTitle}>Refine your journey</Text>
          <TouchableOpacity onPress={onClose}>
            <Text style={s.sheetDone}>Done</Text>
          </TouchableOpacity>
        </View>
        <ScrollView style={{ flex: 1 }} contentContainerStyle={s.sheetBody}>
          <Text style={s.sectionLabel}>Quick actions</Text>
          <View style={s.quickActions}>
            {quickActions.map((a) => (
              <TouchableOpacity
                key={a}
                onPress={() => setMessage(a)}
                style={[s.quickChip, message === a && s.quickChipSelected]}
                activeOpacity={0.7}
              >
                <Text style={[s.quickChipText, message === a && s.quickChipTextSelected]}>{a}</Text>
              </TouchableOpacity>
            ))}
          </View>
          <View style={s.chatInput}>
            <TextInput
              value={message}
              onChangeText={setMessage}
              placeholder="Tell your concierge how to adjust…"
              placeholderTextColor={colors.stone}
              style={s.chatTextInput}
            />
            <TouchableOpacity
              style={[s.sendBtn, !message.trim() && s.sendBtnDisabled]}
              disabled={!message.trim()}
              activeOpacity={0.8}
            >
              <Text style={s.sendBtnText}>Send</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </SafeAreaView>
    </Modal>
  )
}

export default function ItineraryScreen() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const itinerary = useItineraryStore((state) => state.itinerary)
  const [activeDay, setActiveDay] = useState(1)
  const [refineOpen, setRefineOpen] = useState(false)

  if (!itinerary) {
    return (
      <SafeAreaView style={[s.root, { alignItems: "center", justifyContent: "center" }]}>
        <StatusBar barStyle="dark-content" backgroundColor={colors.sand} />
        <Text style={s.emptyTitle}>No itinerary loaded</Text>
        <Text style={s.emptySubtitle}>Plan a trip from the Discover tab.</Text>
        <TouchableOpacity onPress={() => router.push("/")} style={s.ctaBtn} activeOpacity={0.8}>
          <Text style={s.ctaBtnText}>Plan a journey</Text>
        </TouchableOpacity>
      </SafeAreaView>
    )
  }

  const currentDay = itinerary.days.find((d) => d.dayNumber === activeDay) ?? itinerary.days[0]

  return (
    <SafeAreaView style={s.root}>
      <StatusBar barStyle="dark-content" backgroundColor={colors.sand} />

      {/* Header */}
      <View style={s.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={s.backLink}>← Back</Text>
        </TouchableOpacity>
        <View style={s.headerActions}>
          <TouchableOpacity style={s.outlineBtn} activeOpacity={0.8}>
            <Text style={s.outlineBtnText}>Save</Text>
          </TouchableOpacity>
          <TouchableOpacity style={s.filledBtn} activeOpacity={0.8}>
            <Text style={s.filledBtnText}>Start trip</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={s.outlineBtn}
            onPress={() => router.push({ pathname: "/itinerary/wallet", params: { id } })}
            activeOpacity={0.8}
          >
            <Text style={s.outlineBtnText}>Wallet</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Map strip */}
      <View style={s.mapStrip}>
        <Text style={s.mapStripText}>Map View</Text>
        <Text style={s.mapStripSub}>Google Maps coming soon</Text>
      </View>

      {/* Trip info */}
      <View style={s.tripInfo}>
        <Text style={s.tripTitle}>{itinerary.destination}</Text>
        <Text style={s.tripSummary} numberOfLines={2}>{itinerary.summary}</Text>
      </View>

      {/* Day tabs */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={s.dayTabs}
      >
        {itinerary.days.map((day) => (
          <TouchableOpacity
            key={day.dayNumber}
            onPress={() => setActiveDay(day.dayNumber)}
            style={[s.dayTab, activeDay === day.dayNumber && s.dayTabActive]}
            activeOpacity={0.7}
          >
            <Text style={[s.dayTabText, activeDay === day.dayNumber && s.dayTabTextActive]}>
              Day {day.dayNumber}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Activities */}
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={s.activitiesList}
        showsVerticalScrollIndicator={false}
      >
        {currentDay && (
          <>
            <Text style={s.dayTheme}>Day {currentDay.dayNumber} — {currentDay.theme}</Text>
            {currentDay.activities.map((activity) => (
              <ActivityCard key={activity.id} activity={activity} />
            ))}
            <View style={s.dayFooter}>
              <Text style={s.dayMeta}>
                Day total: <Text style={{ color: colors.terracotta, fontWeight: "600" }}>${currentDay.totalCost}</Text>
              </Text>
              <Text style={s.dayMeta}>~{currentDay.totalDistanceKm} km</Text>
            </View>
          </>
        )}
      </ScrollView>

      {/* FAB */}
      <TouchableOpacity onPress={() => setRefineOpen(true)} style={s.fab} activeOpacity={0.85}>
        <Text style={{ fontSize: 22 }}>💬</Text>
      </TouchableOpacity>

      <RefineSheet visible={refineOpen} onClose={() => setRefineOpen(false)} />
    </SafeAreaView>
  )
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.sand },
  header: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 20, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: colors.linen },
  backLink: { color: colors.terracotta, fontWeight: "600", fontSize: 15 },
  headerActions: { flexDirection: "row", gap: 8 },
  outlineBtn: { borderWidth: 1, borderColor: colors.terracotta, borderRadius: radius.btn, paddingHorizontal: 12, paddingVertical: 7 },
  outlineBtnText: { color: colors.terracotta, fontSize: 13, fontWeight: "600" },
  filledBtn: { backgroundColor: colors.terracotta, borderRadius: radius.btn, paddingHorizontal: 12, paddingVertical: 7 },
  filledBtnText: { color: colors.white, fontSize: 13, fontWeight: "600" },
  mapStrip: { height: 130, backgroundColor: colors.linen, alignItems: "center", justifyContent: "center", borderBottomWidth: 1, borderBottomColor: colors.linen },
  mapStripText: { color: colors.stone, fontSize: 14 },
  mapStripSub: { color: colors.stone, fontSize: 11, opacity: 0.6, marginTop: 4 },
  tripInfo: { paddingHorizontal: 20, paddingTop: 14, paddingBottom: 4 },
  tripTitle: { fontSize: 24, fontWeight: "700", color: colors.clay },
  tripSummary: { fontSize: 13, color: colors.stone, marginTop: 4, lineHeight: 20 },
  dayTabs: { paddingHorizontal: 20, paddingVertical: 10, gap: 8, flexDirection: "row" },
  dayTab: { borderRadius: radius.chip, paddingHorizontal: 16, paddingVertical: 8, backgroundColor: colors.white, borderWidth: 1, borderColor: colors.linen },
  dayTabActive: { backgroundColor: colors.terracotta, borderColor: colors.terracotta },
  dayTabText: { fontSize: 13, fontWeight: "500", color: colors.clay },
  dayTabTextActive: { color: colors.white },
  activitiesList: { paddingHorizontal: 20, paddingBottom: 100 },
  dayTheme: { fontSize: 15, fontWeight: "600", color: colors.clay, marginBottom: 14, marginTop: 4 },
  activityCard: { backgroundColor: colors.white, borderRadius: radius.card, padding: 14, marginBottom: 12, borderWidth: 1, borderColor: colors.linen, ...shadow.warm },
  activityRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 8 },
  activityName: { flex: 1, fontSize: 15, fontWeight: "600", color: colors.clay, marginRight: 8 },
  activityCost: { color: colors.terracotta, fontWeight: "700", fontSize: 14 },
  activityMeta: { flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 8 },
  activityTime: { fontSize: 12, color: colors.stone },
  activityWhy: { fontSize: 13, color: colors.stone, fontStyle: "italic", lineHeight: 18 },
  categoryBadge: { borderRadius: radius.chip, paddingHorizontal: 10, paddingVertical: 3 },
  categoryBadgeText: { color: colors.white, fontSize: 11, fontWeight: "600", textTransform: "capitalize" },
  dayFooter: { flexDirection: "row", justifyContent: "space-between", marginTop: 4, marginBottom: 16 },
  dayMeta: { fontSize: 13, color: colors.stone },
  fab: { position: "absolute", bottom: 28, right: 24, width: 56, height: 56, borderRadius: 28, backgroundColor: colors.terracotta, alignItems: "center", justifyContent: "center", shadowColor: colors.terracotta, shadowOpacity: 0.4, shadowRadius: 12, shadowOffset: { width: 0, height: 4 }, elevation: 6 },
  emptyTitle: { fontSize: 18, fontWeight: "600", color: colors.clay, marginBottom: 8 },
  emptySubtitle: { fontSize: 14, color: colors.stone, textAlign: "center", marginBottom: 24 },
  ctaBtn: { backgroundColor: colors.terracotta, borderRadius: radius.btn, paddingHorizontal: 24, paddingVertical: 12 },
  ctaBtnText: { color: colors.white, fontWeight: "600" },
  sheetRoot: { flex: 1, backgroundColor: colors.sand },
  sheetHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingHorizontal: 20, paddingVertical: 16, borderBottomWidth: 1, borderBottomColor: colors.linen },
  sheetTitle: { fontSize: 17, fontWeight: "600", color: colors.clay },
  sheetDone: { color: colors.terracotta, fontWeight: "600", fontSize: 15 },
  sheetBody: { padding: 20 },
  sectionLabel: { fontSize: 11, color: colors.stone, textTransform: "uppercase", letterSpacing: 1.5, marginBottom: 10 },
  quickActions: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 20 },
  quickChip: { borderRadius: radius.chip, paddingHorizontal: 14, paddingVertical: 8, backgroundColor: colors.white, borderWidth: 1, borderColor: colors.linen },
  quickChipSelected: { backgroundColor: colors.terracotta, borderColor: colors.terracotta },
  quickChipText: { fontSize: 13, color: colors.clay },
  quickChipTextSelected: { color: colors.white },
  chatInput: { flexDirection: "row", gap: 8 },
  chatTextInput: { flex: 1, backgroundColor: colors.white, borderWidth: 1, borderColor: colors.linen, borderRadius: radius.btn, paddingHorizontal: 14, paddingVertical: 10, fontSize: 14, color: colors.clay },
  sendBtn: { backgroundColor: colors.terracotta, borderRadius: radius.btn, paddingHorizontal: 16, justifyContent: "center" },
  sendBtnDisabled: { opacity: 0.4 },
  sendBtnText: { color: colors.white, fontWeight: "600" },
})
